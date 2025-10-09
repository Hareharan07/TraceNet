// Test upload preset
require('dotenv').config({ path: '.env.local' });
const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function testUploadPreset() {
  try {
    console.log('Testing upload preset...');
    
    // Try to get upload preset details
    const result = await cloudinary.api.upload_preset(process.env.CLOUDINARY_UPLOAD_PRESET);
    console.log('Upload preset found:', result);
    
  } catch (error) {
    console.error('Upload preset error:', error);
    
    if (error.http_code === 404) {
      console.log('\n❌ Upload preset "user_avatars" not found!');
      console.log('Please create it in your Cloudinary dashboard:');
      console.log('1. Go to https://cloudinary.com/console');
      console.log('2. Navigate to Settings → Upload');
      console.log('3. Click "Add upload preset"');
      console.log('4. Name: user_avatars');
      console.log('5. Mode: Unsigned');
      console.log('6. Save');
    }
  }
}

testUploadPreset();
