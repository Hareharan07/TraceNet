# Vertex AI Multimodal Setup Guide

## Prerequisites
- Google Cloud Project (you have: `genaiscar`)
- Billing enabled on Google Cloud
- Vertex AI API enabled

## Step 1: Enable Vertex AI API

1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Select your project: `genaiscar`
3. Navigate to **APIs & Services** > **Library**
4. Search for "Vertex AI API"
5. Click **Enable**

## Step 2: Create Service Account

Run these commands in your terminal:

```bash
# Set your project ID
gcloud config set project genaiscar

# Create a service account
gcloud iam service-accounts create vertex-ai-service \
    --display-name="Vertex AI Service Account"

# Grant necessary permissions
gcloud projects add-iam-policy-binding genaiscar \
    --member="serviceAccount:vertex-ai-service@genaiscar.iam.gserviceaccount.com" \
    --role="roles/aiplatform.user"

# Create and download the key
gcloud iam service-accounts keys create ./google-cloud-key.json \
    --iam-account=vertex-ai-service@genaiscar.iam.gserviceaccount.com
```

## Step 3: Configure Environment

Add to your `.env.local`:

```bash
# Service Account Key Path
GOOGLE_APPLICATION_CREDENTIALS='./google-cloud-key.json'
```

## Step 4: Update Database Schema

Add metadata column to messages table:

```sql
-- Run this in your Neon database console
ALTER TABLE messages ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_messages_metadata ON messages USING gin(metadata);
```

## Step 5: Test the API

### Test Embeddings API

```bash
curl -X POST http://localhost:3000/api/embeddings \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Beautiful sunset over the ocean",
    "imageUrl": "https://example.com/sunset.jpg",
    "dimension": 128
  }'
```

### Test Multimodal Chat

```bash
curl -X POST http://localhost:3000/api/chat-multimodal \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "message": "What is in this image?",
    "imageUrl": "https://example.com/image.jpg"
  }'
```

## API Endpoints

### 1. `/api/embeddings` - Generate Multimodal Embeddings

**POST** - Generate embeddings for images and text

Request:
```json
{
  "imageUrl": "https://example.com/image.jpg",
  "text": "Description of the image",
  "dimension": 128
}
```

Response:
```json
{
  "success": true,
  "imageEmbedding": [0.123, -0.456, ...],
  "textEmbedding": [0.789, -0.012, ...],
  "dimension": 128
}
```

**GET** - Compare similarity between embeddings

Request:
```
/api/embeddings?embedding1=[...]&embedding2=[...]
```

Response:
```json
{
  "success": true,
  "similarity": 0.87,
  "percentage": "87.00%"
}
```

### 2. `/api/chat-multimodal` - Multimodal Chat

**POST** - Send message with optional image

Request:
```json
{
  "userId": 1,
  "message": "What's in this image?",
  "imageUrl": "https://example.com/photo.jpg",
  "chatId": null
}
```

Response:
```json
{
  "success": true,
  "chatId": 123,
  "response": "This image shows a beautiful sunset...",
  "model": "gemini-1.5-pro-vision"
}
```

## Features

✅ **Multimodal Embeddings** - Generate embeddings for images and text
✅ **Similarity Comparison** - Compare similarity between embeddings
✅ **Vision Chat** - Chat about images with Vertex AI Gemini
✅ **Hybrid Approach** - Text-only uses Google AI, multimodal uses Vertex AI
✅ **Cost Optimization** - Only uses Vertex AI when images are included
✅ **Database Storage** - Stores image URLs in metadata column

## Pricing

### Vertex AI Multimodal Embeddings
- $0.00006 per 1,000 characters of text
- $0.0002 per image

### Vertex AI Gemini 1.5 Pro
- Input: $0.000125 per 1,000 characters
- Output: $0.000375 per 1,000 characters
- Images: $0.0025 per image

### Google AI Gemini (Free Tier)
- 60 requests per minute
- 1 million tokens per month
- Used for text-only chats

## Troubleshooting

### Authentication Error

```
Error: Authentication failed
```

**Solution**: Make sure `GOOGLE_APPLICATION_CREDENTIALS` points to valid JSON key file.

### Permission Denied

```
Error: Permission denied
```

**Solution**: Enable Vertex AI API and grant IAM roles to service account.

### Module Not Found

```
Error: Cannot find module '@google-cloud/vertexai'
```

**Solution**: Run `npm install @google-cloud/vertexai`

## Next Steps

1. Update your chat UI to support image uploads
2. Add image preview in chat messages
3. Implement similarity search for images
4. Create vector database for embeddings storage
5. Add image gallery with semantic search

## Resources

- [Vertex AI Documentation](https://cloud.google.com/vertex-ai/docs)
- [Multimodal Embeddings Guide](https://cloud.google.com/vertex-ai/docs/generative-ai/embeddings/get-multimodal-embeddings)
- [Gemini Vision Guide](https://cloud.google.com/vertex-ai/docs/generative-ai/multimodal/overview)
