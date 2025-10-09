// Test Cloudinary configuration
require('dotenv').config({ path: '.env.local' });

console.log('Testing Cloudinary configuration...');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY);
console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '[HIDDEN]' : 'Missing');
console.log('CLOUDINARY_UPLOAD_PRESET:', process.env.CLOUDINARY_UPLOAD_PRESET);

// Test if we can import the required modules
try {
  const { v2: cloudinary } = require('cloudinary');
  console.log('Cloudinary module imported successfully');
  
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  
  console.log('Cloudinary configured successfully');
} catch (error) {
  console.error('Error importing or configuring Cloudinary:', error);
}
