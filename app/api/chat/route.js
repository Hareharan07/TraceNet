import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

// Helper function to get model mapping (updated with correct Google AI model names)
function getModelsToTry(model) {
  const modelMapping = {
    'gemini-1.5-pro': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
    'gemini-1.5-flash': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
    'gemini-pro': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
    'gpt-4': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
    'claude': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
    'llama': ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'],
  };
  return modelMapping[model] || ['gemini-2.0-flash', 'gemini-flash-latest', 'gemini-pro-latest'];
}

// Helper function to build error message
function buildErrorMessage(errorMessage, message) {
  let suggestions = [];
  
  if (errorMessage.includes('503') || errorMessage.includes('overloaded')) {
    suggestions = [
      '🔄 The AI model is currently experiencing high traffic',
      '⏱️ Please wait a moment and try again',
      '💡 Try selecting a different AI model from the top of the page',
      '🌐 Or check the API status at: https://status.cloud.google.com/'
    ];
  } else if (errorMessage.includes('401') || errorMessage.includes('API_KEY') || errorMessage.includes('expired')) {
    suggestions = [
      '🔑 Your API key may be invalid or expired',
      '📋 Get a new key from: https://aistudio.google.com/app/apikey',
      '⚙️ Add it to your .env.local file: GOOGLE_AI_API_KEY=your_key'
    ];
  } else if (errorMessage.includes('quota') || errorMessage.includes('429')) {
    suggestions = [
      '📊 You have reached your API quota limit',
      '💳 Check your usage at: https://console.cloud.google.com/',
      '⏰ Quotas reset daily, try again later'
    ];
  } else {
    suggestions = [
      '🔍 Check your internet connection',
      '🔄 Try refreshing the page',
      '💬 Your message was: "' + message.substring(0, 100) + '..."'
    ];
  }
  
  return '⚠️ **Unable to generate AI response**\n\n' + 
         errorMessage + 
         '\n\n**What you can do:**\n' + 
         suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
}

// Helper function to attempt AI generation with a specific model
async function tryGenerateWithModel(apiModel, contents, apiKey, attempt, maxRetries) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${apiModel}:generateContent?key=${apiKey}`;
  
  console.log(`Attempt ${attempt + 1}/${maxRetries} with model ${apiModel}...`);
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents })
  });

  const responseText = await response.text();
  
  if (!response.ok) {
    const errorData = JSON.parse(responseText);
    
    // Check if it's a 503 overload error
    if (response.status === 503 || errorData?.error?.code === 503) {
      console.log(`Model ${apiModel} is overloaded, waiting before retry...`);
      
      // Exponential backoff: wait 1s, 2s, 4s
      const waitTime = Math.pow(2, attempt) * 1000;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      
      throw new Error(`Model overloaded: ${apiModel}`);
    }
    
    // For other errors, throw immediately
    throw new Error(`API Error: ${response.status} - ${responseText}`);
  }

  const data = JSON.parse(responseText);
  
  if (data.candidates && data.candidates.length > 0) {
    return data.candidates[0].content.parts[0].text;
  }
  
  throw new Error('No response generated from AI');
}

// Helper function to generate AI response with retry logic
async function generateAIResponse(apiKey, chatHistory, model, message) {
  if (!apiKey) {
    return `⚠️ Google AI API Key is not configured.

Please get an API key from Google AI Studio:
1. Visit: https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key (starts with "AIza...")
4. Add it to .env.local: GOOGLE_AI_API_KEY='your_key_here'

Your message was: "${message}"`;
  }

  console.log('Generating AI response with Google AI...');
  
  const modelsToTry = getModelsToTry(model);
  
  // Build request with chat history
  const contents = chatHistory.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  // Retry logic with exponential backoff and model fallback
  let lastError = null;
  const maxRetries = 3;
  
  for (const apiModel of modelsToTry) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await tryGenerateWithModel(apiModel, contents, apiKey, attempt, maxRetries);
        console.log(`AI response generated successfully with ${apiModel}`);
        return response;
      } catch (fetchError) {
        lastError = fetchError;
        console.error(`Error with ${apiModel} (attempt ${attempt + 1}):`, fetchError.message);
        
        // If it's the last attempt with this model, try next model
        if (attempt === maxRetries - 1) {
          console.log(`All retries exhausted for ${apiModel}, trying next model...`);
          break;
        }
        
        // Wait before retry (exponential backoff)
        const waitTime = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  // If all models and retries failed
  throw lastError || new Error('All models failed to generate response');
}

export async function POST(request) {
  try {
    const { userId, message, model = 'gemini-1.5-flash', chatId = null } = await request.json();

    console.log('Chat API called with:', { userId, message: message?.substring(0, 50), model, chatId });

    if (!userId || !message) {
      return NextResponse.json(
        { success: false, error: 'userId and message are required' },
        { status: 400 }
      );
    }

    let currentChatId = chatId;

    // Create new chat if none provided
    if (!currentChatId) {
      console.log('Creating new chat...');
      const newChat = await sql`
        INSERT INTO chats (user_id, title) 
        VALUES (${userId}, ${message.substring(0, 50) + '...'}) 
        RETURNING id
      `;
      currentChatId = newChat[0].id;
      console.log('New chat created with ID:', currentChatId);
    }

    // Save user message
    console.log('Saving user message...');
    await sql`
      INSERT INTO messages (chat_id, user_id, content, role) 
      VALUES (${currentChatId}, ${userId}, ${message}, 'user')
    `;

    // Get conversation history for context
    console.log('Loading chat history...');
    const chatHistory = await sql`
      SELECT content, role FROM messages 
      WHERE chat_id = ${currentChatId} 
      ORDER BY created_at ASC
    `;
    console.log('Chat history loaded, messages count:', chatHistory.length);

    // Generate AI response using Google AI API with retry logic
    let aiResponse;
    try {
      const apiKey = process.env.GOOGLE_AI_API_KEY;
      aiResponse = await generateAIResponse(apiKey, chatHistory, model, message);
    } catch (aiError) {
      console.error('AI generation error:', aiError);
      aiResponse = buildErrorMessage(aiError.message, message);
    }

    // Save AI response
    await sql`
      INSERT INTO messages (chat_id, user_id, content, role) 
      VALUES (${currentChatId}, ${userId}, ${aiResponse}, 'assistant')
    `;

    // Track API usage (skip if table doesn't exist)
    try {
      await sql`
        INSERT INTO api_usage (user_id, endpoint, model_used, tokens_used, cost) 
        VALUES (${userId}, 'chat', ${model}, ${aiResponse.length}, 0.001)
      `;
    } catch (usageError) {
      console.warn('Could not track API usage (table may not exist):', usageError.message);
    }

    return NextResponse.json({
      success: true,
      chatId: currentChatId,
      response: aiResponse,
      model: model
    });

  } catch (error) {
    console.error('Chat API error:', error);
    console.error('Error stack:', error.stack);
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
      // Get specific chat messages
      const messages = await sql`
        SELECT id, content, role, created_at FROM messages 
        WHERE chat_id = ${chatId} AND user_id = ${userId}
        ORDER BY created_at ASC
      `;
      
      return NextResponse.json({ 
        success: true, 
        messages: messages.map(msg => ({
          id: msg.id,
          content: msg.content,
          role: msg.role,
          timestamp: msg.created_at
        }))
      });
    } else {
      // Get all user chats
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

// DELETE endpoint to delete a chat and all its messages
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get('chatId');

    if (!chatId) {
      return NextResponse.json(
        { success: false, error: 'chatId is required' },
        { status: 400 }
      );
    }

    // Delete all messages in the chat
    await sql`DELETE FROM messages WHERE chat_id = ${chatId}`;
    
    // Delete the chat itself
    await sql`DELETE FROM chats WHERE id = ${chatId}`;

    return NextResponse.json({ 
      success: true, 
      message: 'Chat deleted successfully' 
    });

  } catch (error) {
    console.error('Delete chat error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete chat' },
      { status: 500 }
    );
  }
}
