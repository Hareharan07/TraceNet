// Simple test to verify upload endpoint
async function testUploadEndpoint() {
  try {
    console.log('Testing upload endpoint...');
    
    // Create a simple test FormData (without actual file)
    const formData = new FormData();
    formData.append('userId', '1');
    
    const response = await fetch('http://localhost:3000/api/upload-image', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    console.log('Response:', result);
    
    // This should return error about missing file, which means endpoint is working
    if (result.error === 'File and userId are required') {
      console.log('✅ Upload endpoint is working (correctly rejected request without file)');
    } else {
      console.log('❌ Unexpected response');
    }
    
  } catch (error) {
    console.error('❌ Upload endpoint error:', error);
  }
}

testUploadEndpoint();
