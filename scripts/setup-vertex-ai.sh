#!/bin/bash

# Vertex AI Multimodal Setup Script
# This script helps you set up Vertex AI integration for your GenAI app

set -e

echo "🚀 Vertex AI Multimodal Setup"
echo "=============================="
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI is not installed"
    echo "📦 Install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

echo "✅ gcloud CLI is installed"
echo ""

# Set project ID
PROJECT_ID=${GOOGLE_CLOUD_PROJECT_ID:-"genaiscar"}
LOCATION=${GOOGLE_CLOUD_LOCATION:-"us-central1"}
SERVICE_ACCOUNT_NAME="vertex-ai-service"
KEY_FILE="./google-cloud-key.json"

echo "📋 Configuration:"
echo "  Project ID: $PROJECT_ID"
echo "  Location: $LOCATION"
echo "  Service Account: $SERVICE_ACCOUNT_NAME"
echo ""

# Confirm before proceeding
read -p "Do you want to continue with this configuration? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Setup cancelled"
    exit 1
fi

echo ""
echo "🔧 Step 1: Setting up project..."
gcloud config set project $PROJECT_ID

echo ""
echo "🔧 Step 2: Enabling Vertex AI API..."
gcloud services enable aiplatform.googleapis.com

echo ""
echo "🔧 Step 3: Creating service account..."
if gcloud iam service-accounts describe ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com &> /dev/null; then
    echo "ℹ️  Service account already exists"
else
    gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME \
        --display-name="Vertex AI Service Account" \
        --description="Service account for Vertex AI multimodal operations"
fi

echo ""
echo "🔧 Step 4: Granting permissions..."
gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/aiplatform.user" \
    --quiet

gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="roles/storage.objectViewer" \
    --quiet

echo ""
echo "🔧 Step 5: Creating service account key..."
if [ -f "$KEY_FILE" ]; then
    echo "⚠️  Key file already exists at $KEY_FILE"
    read -p "Do you want to create a new key? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        mv $KEY_FILE "${KEY_FILE}.backup"
        echo "📁 Old key backed up to ${KEY_FILE}.backup"
        gcloud iam service-accounts keys create $KEY_FILE \
            --iam-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
    fi
else
    gcloud iam service-accounts keys create $KEY_FILE \
        --iam-account=${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com
fi

echo ""
echo "🔧 Step 6: Updating .env.local..."
if grep -q "GOOGLE_APPLICATION_CREDENTIALS" .env.local 2>/dev/null; then
    echo "ℹ️  GOOGLE_APPLICATION_CREDENTIALS already exists in .env.local"
else
    echo "" >> .env.local
    echo "# Vertex AI Service Account Key" >> .env.local
    echo "GOOGLE_APPLICATION_CREDENTIALS='$KEY_FILE'" >> .env.local
    echo "✅ Added GOOGLE_APPLICATION_CREDENTIALS to .env.local"
fi

echo ""
echo "🔧 Step 7: Installing dependencies..."
npm install @google-cloud/vertexai

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Run the database migration:"
echo "   - Go to your Neon dashboard: https://console.neon.tech"
echo "   - Navigate to SQL Editor"
echo "   - Run the SQL from: database/migrations/add_multimodal_support.sql"
echo ""
echo "2. Test the setup:"
echo "   npm run dev"
echo "   Then try the API endpoints in VERTEX_AI_SETUP.md"
echo ""
echo "3. Update your chat UI to support image uploads"
echo ""
echo "📚 Documentation: See VERTEX_AI_SETUP.md for detailed usage"
echo ""
echo "⚠️  Important: Add google-cloud-key.json to .gitignore!"
echo ""

# Check if key file is in .gitignore
if ! grep -q "google-cloud-key.json" .gitignore 2>/dev/null; then
    echo "google-cloud-key.json" >> .gitignore
    echo "✅ Added google-cloud-key.json to .gitignore"
fi

echo ""
echo "🎉 All done! Happy coding!"
