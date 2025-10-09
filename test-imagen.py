#!/usr/bin/env python3
"""
Test script for Google Vertex AI Imagen 3.0 Image Generation
This will help verify if your Vertex AI API is enabled and working
"""

import os
import sys
from pathlib import Path

# Load environment variables
try:
    from dotenv import load_dotenv
    load_dotenv('.env.local')
except ImportError:
    print(
        "⚠️  Warning: python-dotenv not installed. "
        "Make sure environment variables are set."
    )

# Get configuration from environment
PROJECT_ID = os.getenv('GOOGLE_CLOUD_PROJECT_ID', 'genaiscar')
LOCATION = os.getenv('GOOGLE_CLOUD_LOCATION', 'us-central1')
CREDENTIALS_PATH = os.getenv('GOOGLE_APPLICATION_CREDENTIALS')

print("=" * 60)
print("🧪 Testing Vertex AI Imagen 3.0 Setup")
print("=" * 60)
print(f"📋 Project ID: {PROJECT_ID}")
print(f"🌍 Location: {LOCATION}")
print(
    "🔑 Credentials: "
    f"{CREDENTIALS_PATH or 'Not set - will use default credentials'}"
)
print("=" * 60)

# Check if credentials file exists
if CREDENTIALS_PATH:
    if not Path(CREDENTIALS_PATH).exists():
        print(f"❌ ERROR: Credentials file not found at: {CREDENTIALS_PATH}")
        print("\n📝 To fix this:")
        print("1. Go to: https://console.cloud.google.com/apis/credentials")
        print("2. Create a Service Account Key (JSON)")
        print("3. Save it in your project directory")
        print("4. Update GOOGLE_APPLICATION_CREDENTIALS in .env.local")
        sys.exit(1)
    else:
        print("✅ Credentials file found")
        os.environ['GOOGLE_APPLICATION_CREDENTIALS'] = CREDENTIALS_PATH

# Try to import vertexai
print("\n📦 Checking dependencies...")
try:
    import vertexai
    from vertexai.preview.vision_models import ImageGenerationModel
    print("✅ vertexai package installed")
except ImportError as e:
    print(f"❌ ERROR: {e}")
    print("\n📝 To install, run:")
    print("   pip install google-cloud-aiplatform")
    sys.exit(1)

# Initialize Vertex AI
print("\n🚀 Initializing Vertex AI...")
try:
    vertexai.init(project=PROJECT_ID, location=LOCATION)
    print("✅ Vertex AI initialized successfully")
except Exception as e:
    print("❌ ERROR: Failed to initialize Vertex AI")
    print(f"   {e}")
    print("\n📝 Common issues:")
    print("1. Vertex AI API not enabled - Go to:")
    print(
        "   https://console.cloud.google.com/apis/library/"
        f"aiplatform.googleapis.com?project={PROJECT_ID}"
    )
    print("2. Service account doesn't have permissions")
    print("3. Wrong project ID or location")
    sys.exit(1)

# Try to load the model
print("\n🤖 Loading Imagen 3.0 model...")
try:
    model = ImageGenerationModel.from_pretrained("imagen-3.0-generate-001")
    print("✅ Model loaded successfully")
except Exception as e:
    print("❌ ERROR: Failed to load model")
    print(f"   {e}")
    print("\n📝 This usually means:")
    print("1. The Imagen API is not enabled in your project")
    print("2. You don't have access to Imagen 3.0")
    print("\nTo enable Imagen, go to:")
    print(
        "   https://console.cloud.google.com/vertex-ai/"
        f"generative/vision?project={PROJECT_ID}"
    )
    sys.exit(1)

# Try to generate a test image
print("\n🎨 Generating test image...")
try:
    prompt = "A cute robot waving hello, digital art style"
    print(f"   Prompt: {prompt}")

    images = model.generate_images(
        prompt=prompt,
        number_of_images=1,
        language="en",
        aspect_ratio="1:1",
        safety_filter_level="block_some",
        person_generation="allow_adult",
    )

    # Save the image
    output_file = "test-imagen-output.png"
    images[0].save(location=output_file, include_generation_parameters=False)

    file_size = len(images[0]._image_bytes)
    print("✅ Image generated successfully!")
    print(f"   📁 Saved to: {output_file}")
    print(f"   📊 Size: {file_size:,} bytes ({file_size/1024:.1f} KB)")

    print("\n" + "=" * 60)
    print("🎉 SUCCESS! Vertex AI Imagen 3.0 is working!")
    print("=" * 60)
    print("\n📋 Next steps:")
    print("1. Your API is ready to use Imagen 3.0")
    print("2. I'll update your API route to support both services")
    print("3. You can choose between:")
    print("   • Pollinations.ai (free, instant)")
    print("   • Vertex AI Imagen 3.0 (premium, better quality)")

except Exception as e:
    print("❌ ERROR: Failed to generate image")
    print(f"   {e}")
    print("\n📝 Possible issues:")
    print("1. API quota exceeded")
    print("2. Billing not enabled")
    print("3. Safety filters blocked the prompt")
    sys.exit(1)
