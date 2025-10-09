import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';
import { spawn } from 'child_process';
import path from 'path';

// Force Node.js runtime for child_process support
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const sql = neon(process.env.DATABASE_URL);

// Helper function to generate image using Vertex AI Imagen
async function generateImageWithVertexAI(prompt, aspectRatio = '1:1') {
  try {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(process.cwd(), 'generate-imagen.py');
      const pythonPath = '/Users/rahulkarthikt/Documents/genai/.venv/bin/python';
      
      const python = spawn(pythonPath, [
        pythonScript,
        prompt,
        aspectRatio
      ]);

      let output = '';
      let error = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        error += data.toString();
      });

      python.on('close', (code) => {
        if (code === 0) {
          try {
            const result = JSON.parse(output);
            resolve(result);
          } catch (parseError) {
            console.error('JSON parse error:', parseError.message);
            reject(new Error('Failed to parse Python output: ' + output));
          }
        } else {
          reject(new Error('Vertex AI error: ' + error));
        }
      });
    });
  } catch (executionError) {
    console.error('Vertex AI execution error:', executionError);
    throw executionError;
  }
}

// Helper function to generate image using Pollinations.ai (free)
function generateImageWithPollinations(prompt) {
  const encodedPrompt = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true`;
}

export async function POST(request) {
  try {
    const { 
      userId, 
      prompt, 
      style = 'realistic', 
      size = '1024x1024',
      provider = 'pollinations' // 'pollinations' or 'vertexai'
    } = await request.json();

    if (!userId || !prompt) {
      return NextResponse.json(
        { success: false, error: 'userId and prompt are required' },
        { status: 400 }
      );
    }

    // Enhance prompt with style
    const enhancedPrompt = `${prompt}, ${style} style, high quality, detailed`;

    console.log('Generating image with:', { provider, prompt: enhancedPrompt, size });

    let imageUrl;
    let imageData = null;
    let cost;
    let model;

    // Determine aspect ratio for Vertex AI
    const getAspectRatio = (imageSize) => {
      if (imageSize === '1024x768') return '4:3';
      if (imageSize === '768x1024') return '3:4';
      return '1:1';
    };

    try {
      if (provider === 'vertexai') {
        // Use Vertex AI Imagen 3.0 (premium)
        const aspectRatio = getAspectRatio(size);
        const result = await generateImageWithVertexAI(enhancedPrompt, aspectRatio);
        
        imageUrl = result.imageUrl; // Will be base64 or Cloud Storage URL
        imageData = result.imageData; // Base64 image data
        cost = 0.02; // Vertex AI pricing
        model = 'imagen-3.0-generate-001';
        
        console.log('Vertex AI image generated');
      } else {
        // Use Pollinations.ai (free, instant)
        imageUrl = generateImageWithPollinations(enhancedPrompt);
        cost = 0; // Free service
        model = 'pollinations-ai';
        
        console.log('Pollinations.ai URL generated:', imageUrl);
      }
    } catch (aiError) {
      console.error('Image generation error:', aiError);
      
      // Fallback to Pollinations.ai if Vertex AI fails
      if (provider === 'vertexai') {
        console.log('Falling back to Pollinations.ai...');
        imageUrl = generateImageWithPollinations(enhancedPrompt);
        cost = 0;
        model = 'pollinations-ai-fallback';
      } else {
        return NextResponse.json(
          { success: false, error: 'Failed to generate image' },
          { status: 500 }
        );
      }
    }

    // Save to image_generations table
    const imageRecord = await sql`
      INSERT INTO image_generations (user_id, prompt, style, size, image_url, cost, model_used) 
      VALUES (${userId}, ${enhancedPrompt}, ${style}, ${size}, ${imageUrl}, ${cost}, ${model})
      RETURNING id, created_at
    `;

    // Track API usage
    try {
      await sql`
        INSERT INTO api_usage (user_id, endpoint, model_used, tokens_used, cost) 
        VALUES (${userId}, 'image-generation', ${model}, 1, ${cost})
      `;
    } catch (usageError) {
      console.warn('Could not track API usage:', usageError.message);
    }

    return NextResponse.json({
      success: true,
      imageId: imageRecord[0].id,
      imageUrl: imageUrl,
      imageData: imageData,
      prompt: enhancedPrompt,
      provider: model,
      createdAt: imageRecord[0].created_at
    });

  } catch (error) {
    console.error('Image generation API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process image generation: ' + error.message },
      { status: 500 }
    );
  }
}

// Get user's image generation history
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      );
    }

    const images = await sql`
      SELECT id, prompt, style, size, image_url, cost, created_at 
      FROM image_generations 
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 20
    `;

    return NextResponse.json({
      success: true,
      images: images
    });

  } catch (error) {
    console.error('Get images error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get image history' },
      { status: 500 }
    );
  }
}

// Delete an image
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get('imageId');
    const userId = searchParams.get('userId');

    if (!imageId || !userId) {
      return NextResponse.json(
        { success: false, error: 'imageId and userId are required' },
        { status: 400 }
      );
    }

    // Delete the image (only if it belongs to the user)
    const result = await sql`
      DELETE FROM image_generations 
      WHERE id = ${imageId} AND user_id = ${userId}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Image not found or unauthorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Image deleted successfully',
      deletedId: result[0].id
    });

  } catch (error) {
    console.error('Delete image error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete image' },
      { status: 500 }
    );
  }
}
