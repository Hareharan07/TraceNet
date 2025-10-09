// Test the API key from environment variables
const apiKey = process.env.GOOGLE_AI_API_KEY || 'YOUR_API_KEY_HERE';

if (apiKey === 'YOUR_API_KEY_HERE') {
  console.error('❌ Please set GOOGLE_AI_API_KEY environment variable');
  console.error('Usage: GOOGLE_AI_API_KEY=your_key_here node test-api-key.js');
  process.exit(1);
}

async function testGoogleAIKey() {
  console.log('Testing Google AI API with your key...\n');
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: 'Say hello in one sentence' }]
        }]
      })
    });

    const data = await response.json();
    
    if (response.ok && data.candidates) {
      console.log('✅ SUCCESS! API key works perfectly!');
      console.log('AI Response:', data.candidates[0].content.parts[0].text);
      console.log('\n🎉 Your chat application is now ready to use!');
      console.log('Visit: http://localhost:3000/chat');
    } else {
      console.log('❌ FAILED!');
      console.log('Status:', response.status);
      console.log('Error:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
}

testGoogleAIKey();
