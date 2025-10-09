import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

// Note: Now using Google AI API exclusively instead of Vertex AI
// No Vertex AI initialization needed - simpler and no quota issues!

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
  
  return imageUrl;
}

// Helper to build multimodal request contents
async function buildMultimodalContents(chatHistory, imageUrl) {
  const contents = [];
  
  for (const msg of chatHistory) {
    const parts = [];
    
    // Add image only to the latest user message
    const isLatestMessage = msg === chatHistory[chatHistory.length - 1];
    if (isLatestMessage && imageUrl) {
      const imageData = await getImageBase64(imageUrl);
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData,
        },
      });
    }
    
    parts.push({ text: msg.content });
    
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: parts,
    });
  }
  
  return contents;
}

// Helper to call a single multimodal model
async function callMultimodalModel(modelName, contents, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 404) {
      throw new Error(`Model not found: ${modelName}`);
    }
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  if (!data.candidates || data.candidates.length === 0) {
    throw new Error('No response from model');
  }
  
  return data.candidates[0].content.parts[0].text;
}

// Helper function for multimodal chat with Google AI (instead of Vertex AI)
async function generateMultimodalResponse(apiKey, chatHistory, imageUrl = null) {
  const modelsToTry = ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
  const contents = await buildMultimodalContents(chatHistory, imageUrl);
  
  let lastError = null;
  
  for (const modelName of modelsToTry) {
    try {
      const result = await callMultimodalModel(modelName, contents, apiKey);
      console.log(`Successfully generated response with ${modelName}`);
      return result;
    } catch (error) {
      lastError = error;
      console.log(`Model ${modelName} failed:`, error.message);
      
      // Continue to next model
      if (error.message.includes('Model not found')) {
        continue;
      }
    }
  }
  
  throw lastError || new Error('All models failed to generate response');
}

// Helper function to attempt API call with retry
async function tryApiCall(apiModel, contents, apiKey, attempt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${apiModel}:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents })
  });

  if (!response.ok) {
    const errorText = await response.text();
    
    // If 404 model not found, throw immediately without retry
    if (response.status === 404) {
      throw new Error(`Model not found: ${apiModel}`);
    }
    
    const waitTime = Math.pow(2, attempt) * 1000;
    await new Promise(resolve => setTimeout(resolve, waitTime));
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  if (data.candidates && data.candidates.length > 0) {
    return data.candidates[0].content.parts[0].text;
  }
  
  throw new Error('No response generated');
}

// Helper function for standard text-only chat (existing implementation)
async function generateTextResponse(apiKey, chatHistory) {
  const modelsToTry = ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
  
  const contents = chatHistory.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  let lastError = null;
  const maxRetries = 3;
  
  for (const apiModel of modelsToTry) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await tryApiCall(apiModel, contents, apiKey, attempt);
      } catch (error) {
        lastError = error;
        
        // If model not found (404), skip to next model immediately
        if (error.message.includes('Model not found')) {
          console.log(`Model ${apiModel} not available, trying next...`);
          break;
        }
        
        if (attempt === maxRetries - 1) break;
      }
    }
  }
  
  throw lastError;
}

export async function POST(request) {
  try {
    const { userId, message, model = 'gemini-1.5-flash', chatId = null, imageUrl = null } = await request.json();

    console.log('Chat API called:', { userId, message: message?.substring(0, 50), model, chatId, hasImage: !!imageUrl });

    if (!userId || !message) {
      return NextResponse.json(
        { success: false, error: 'userId and message are required' },
        { status: 400 }
      );
    }

    let currentChatId = chatId;

    // Create new chat if none provided
    if (!currentChatId) {
      const newChat = await sql`
        INSERT INTO chats (user_id, title) 
        VALUES (${userId}, ${message.substring(0, 50) + '...'}) 
        RETURNING id
      `;
      currentChatId = newChat[0].id;
    }

    // Save user message (with image URL if provided)
    await sql`
      INSERT INTO messages (chat_id, user_id, content, role, metadata) 
      VALUES (${currentChatId}, ${userId}, ${message}, 'user', ${imageUrl ? JSON.stringify({ imageUrl }) : null})
    `;

    // Get conversation history
    const chatHistory = await sql`
      SELECT content, role, metadata FROM messages 
      WHERE chat_id = ${currentChatId} 
      ORDER BY created_at ASC
    `;

    // Generate AI response
    let aiResponse;
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    
    try {
      if (imageUrl) {
        // Use Google AI for multimodal (text + image) - higher quota than Vertex AI
        console.log('Using Google AI multimodal (with image)...');
        aiResponse = await generateMultimodalResponse(apiKey, chatHistory, imageUrl);
      } else {
        // Use Google AI for text-only
        console.log('Using Google AI text-only...');
        aiResponse = await generateTextResponse(apiKey, chatHistory);
      }
    } catch (aiError) {
      console.error('AI generation error:', aiError);
      aiResponse = `⚠️ Error generating response: ${aiError.message}`;
    }

    // Save AI response
    await sql`
      INSERT INTO messages (chat_id, user_id, content, role) 
      VALUES (${currentChatId}, ${userId}, ${aiResponse}, 'assistant')
    `;

    return NextResponse.json({
      success: true,
      chatId: currentChatId,
      response: aiResponse,
      model: imageUrl ? 'gemini-1.5-pro-vision' : model
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process chat', details: error.message },
      { status: 500 }
    );
  }
}

// Get chat history
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const chatId = searchParams.get('chatId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      );
    }

    if (chatId) {
      const messages = await sql`
        SELECT id, content, role, metadata, created_at FROM messages 
        WHERE chat_id = ${chatId} AND user_id = ${userId}
        ORDER BY created_at ASC
      `;
      
      return NextResponse.json({ 
        success: true, 
        messages: messages.map(msg => ({
          id: msg.id,
          content: msg.content,
          role: msg.role,
          imageUrl: msg.metadata?.imageUrl || null,
          timestamp: msg.created_at
        }))
      });
    } else {
      const chats = await sql`
        SELECT 
          c.id,
          c.title,
          c.created_at,
          COUNT(m.id) as message_count,
          MAX(m.created_at) as last_message_time
        FROM chats c
        LEFT JOIN messages m ON c.id = m.chat_id
        WHERE c.user_id = ${userId}
        GROUP BY c.id, c.title, c.created_at
        ORDER BY last_message_time DESC NULLS LAST
      `;
      
      return NextResponse.json({ 
        success: true, 
        chats: chats.map(chat => ({
          id: chat.id,
          title: chat.title,
          messageCount: chat.message_count,
          lastMessageTime: chat.last_message_time,
          createdAt: chat.created_at
        }))
      });
    }

  } catch (error) {
    console.error('Get chat error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to get chat data' },
      { status: 500 }
    );
  }
}
