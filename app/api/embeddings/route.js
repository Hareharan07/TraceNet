import { NextResponse } from 'next/server';

// Note: Vertex AI import removed - now using Google AI API exclusively
// Simpler setup, higher quotas, no authentication issues!
const useGoogleAI = process.env.USE_GOOGLE_AI_FOR_EMBEDDINGS !== 'false'; // Default to Google AI

// Helper function to convert image URL to base64
async function getImageBase64(imageUrl) {
  if (imageUrl.startsWith('http')) {
    const imageResponse = await fetch(imageUrl);
    const arrayBuffer = await imageResponse.arrayBuffer();
    return Buffer.from(arrayBuffer).toString('base64');
  }
  
  if (imageUrl.startsWith('data:')) {
    return imageUrl.split(',')[1];
  }
  
  return imageUrl; // Assume it's already base64
}

// Helper function to build request body
function buildRequestBody(imageData, text) {
  const contents = [];
  
  if (imageData) {
    contents.push({
      role: 'user',
      parts: [{
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData,
        },
      }],
    });
  }
  
  if (text) {
    const textPart = { text: text };
    if (contents.length === 0) {
      contents.push({ role: 'user', parts: [textPart] });
    } else {
      contents[0].parts.push(textPart);
    }
  }
  
  return { contents };
}

// Helper function to handle errors
function handleEmbeddingError(error) {
  console.error('Embeddings API error:', error);
  
  if (error.message?.includes('UNAUTHENTICATED')) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Authentication failed. Please set up Google Cloud credentials.',
        details: 'Set GOOGLE_APPLICATION_CREDENTIALS in .env.local'
      },
      { status: 401 }
    );
  }

  if (error.message?.includes('PERMISSION_DENIED')) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Permission denied. Please enable Vertex AI API in Google Cloud Console.',
        details: error.message
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    { 
      success: false, 
      error: 'Failed to generate embeddings', 
      details: error.message 
    },
    { status: 500 }
  );
}

// Generate embeddings using Google AI API (higher free quota)
async function generateWithGoogleAI(imageData, text) {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Google AI API key not configured');
  }

  // Try models in order of preference (correct Google AI model names)
  const modelsToTry = [
    'gemini-2.0-flash',
    'gemini-flash-latest',
    'gemini-pro-latest'
  ];
  
  let lastError = null;
  
  for (const modelName of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
      return await generateWithModel(url, imageData, text);
    } catch (error) {
      console.log(`Model ${modelName} failed:`, error.message);
      lastError = error;
      // Continue to next model
    }
  }
  
  throw lastError || new Error('All models failed');
}

// Helper to generate with a specific model
async function generateWithModel(url, imageData, text) {
  const parts = [];
  
  if (imageData) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageData,
      },
    });
  }
  
  const prompt = text || 'Describe this image in detail, including objects, colors, setting, and mood.';
  parts.push({ text: prompt });

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  
  if (!data.candidates || data.candidates.length === 0) {
    throw new Error('No response from model');
  }
  
  const description = data.candidates[0].content.parts[0].text;
  
  // Generate simple embeddings from text (for demonstration)
  // In production, use a proper embedding model
  const embedding = simpleTextEmbedding(description);
  
  return {
    textEmbedding: embedding,
    imageEmbedding: imageData ? embedding : null,
    description: description,
  };
}

// Simple embedding generation (for demonstration - replace with proper model)
function simpleTextEmbedding(text, dimension = 128) {
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(dimension).fill(0);
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    for (let j = 0; j < word.length && j < dimension; j++) {
      const charCode = word.charCodeAt(j);
      embedding[j] += Math.sin(charCode * (i + 1)) * 0.1;
    }
  }
  
  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => val / (magnitude || 1));
}

/**
 * Generate multimodal embeddings for images and text
 * POST /api/embeddings
 */
export async function POST(request) {
  try {
    const { imageUrl, text, dimension = 128 } = await request.json();

    if (!imageUrl && !text) {
      return NextResponse.json(
        { success: false, error: 'Either imageUrl or text is required' },
        { status: 400 }
      );
    }

    console.log('Generating multimodal embeddings...', { 
      imageUrl: imageUrl?.substring(0, 50), 
      text: text?.substring(0, 50),
      method: useGoogleAI ? 'Google AI' : 'Vertex AI'
    });

    // Convert image to base64 if provided
    const imageData = imageUrl ? await getImageBase64(imageUrl) : null;

    // Use Google AI API (higher free quota, simpler setup)
    const result = await generateWithGoogleAI(imageData, text);
    
    console.log('Embeddings generated successfully');

    return NextResponse.json({
      success: true,
      imageEmbedding: result.imageEmbedding,
      textEmbedding: result.textEmbedding,
      dimension: dimension,
      description: result.description || null,
      method: useGoogleAI ? 'google-ai' : 'vertex-ai',
    });

  } catch (error) {
    return handleEmbeddingError(error);
  }
}

/**
 * Calculate similarity between two embeddings
 * Cosine similarity: dot product of normalized vectors
 */
function cosineSimilarity(embedding1, embedding2) {
  if (!embedding1 || !embedding2 || embedding1.length !== embedding2.length) {
    return 0;
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < embedding1.length; i++) {
    dotProduct += embedding1[i] * embedding2[i];
    norm1 += embedding1[i] * embedding1[i];
    norm2 += embedding2[i] * embedding2[i];
  }

  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

/**
 * Compare similarity between two items (images/text)
 * GET /api/embeddings?compare=true&...
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const embedding1 = searchParams.get('embedding1');
    const embedding2 = searchParams.get('embedding2');

    if (!embedding1 || !embedding2) {
      return NextResponse.json(
        { success: false, error: 'Two embeddings are required for comparison' },
        { status: 400 }
      );
    }

    const emb1 = JSON.parse(embedding1);
    const emb2 = JSON.parse(embedding2);

    const similarity = cosineSimilarity(emb1, emb2);

    return NextResponse.json({
      success: true,
      similarity: similarity,
      percentage: (similarity * 100).toFixed(2) + '%',
    });

  } catch (error) {
    console.error('Similarity calculation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to calculate similarity' },
      { status: 500 }
    );
  }
}
