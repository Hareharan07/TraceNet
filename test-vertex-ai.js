// Test Vertex AI API access
const { VertexAI } = require('@google-cloud/vertexai');

async function testVertexAI() {
  try {
    console.log('Testing Vertex AI API...');
    console.log('Project ID:', process.env.GOOGLE_CLOUD_PROJECT_ID || 'genaiscar');
    console.log('Location:', process.env.GOOGLE_CLOUD_LOCATION || 'us-central1');
    
    const vertexAI = new VertexAI({
      project: process.env.GOOGLE_CLOUD_PROJECT_ID || 'genaiscar',
      location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
    });

    const model = vertexAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
    });

    console.log('Sending test request...');
    const result = await model.generateContent('Say "Hello!"');
    const response = await result.response;
    
    console.log('\n✅ SUCCESS! Vertex AI is working!');
    console.log('Response:', response.candidates[0].content.parts[0].text);
    console.log('\n🎉 You can now use the chat application!');
  } catch (error) {
    console.log('\n❌ FAILED! Vertex AI API is NOT enabled.');
    console.log('Error:', error.message);
    console.log('\nTo fix this:');
    console.log('1. Click: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=genaiscar');
    console.log('2. Click the ENABLE button');
    console.log('3. Wait 30 seconds');
    console.log('4. Run this test again: node test-vertex-ai.js');
  }
}

testVertexAI();
