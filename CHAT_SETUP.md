# Chat API Setup Guide

## Current Status

The chat functionality is implemented but requires Google Cloud Vertex AI credentials to work properly.

## Quick Fix Options

### Option 1: Use Development Mode (Current State)
The API will return helpful mock responses when Vertex AI is not configured. This is useful for testing the UI.

### Option 2: Configure Vertex AI (Recommended for Production)

1. **Create a Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one

2. **Enable Vertex AI API**
   ```bash
   gcloud services enable aiplatform.googleapis.com
   ```

3. **Create Service Account**
   ```bash
   gcloud iam service-accounts create vertex-ai-user \
     --display-name="Vertex AI User"
   ```

4. **Grant Permissions**
   ```bash
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:vertex-ai-user@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
     --role="roles/aiplatform.user"
   ```

5. **Create and Download Key**
   ```bash
   gcloud iam service-accounts keys create vertex-ai-key.json \
     --iam-account=vertex-ai-user@YOUR_PROJECT_ID.iam.gserviceaccount.com
   ```

6. **Configure Environment Variables**
   Create a `.env` file (copy from `.env.example`):
   ```env
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   GOOGLE_CLOUD_LOCATION=us-central1
   GOOGLE_APPLICATION_CREDENTIALS=./vertex-ai-key.json
   DATABASE_URL=your_neon_database_url
   ```

### Option 3: Use Alternative AI Provider (If you prefer)

You can modify `/app/api/chat/route.js` to use:
- OpenAI API (GPT-4, GPT-3.5)
- Anthropic Claude API
- Hugging Face models
- Local LLMs (Ollama, LM Studio)

## Testing the Chat

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Navigate to Chat**
   - Click "Chat" in the navbar
   - Type a message
   - You should see either:
     - A development mode response (if Vertex AI not configured)
     - An actual AI response (if Vertex AI is configured)
     - An error message with helpful debugging info

## Error Messages Explained

- **"Vertex AI not configured"** - Missing GOOGLE_CLOUD_PROJECT_ID in .env
- **"AI Service Error"** - Authentication or API configuration issue
- **"Connection error"** - Database or network issue

## Database Tables Required

Make sure these tables exist in your Neon database:

```sql
-- Chats table
CREATE TABLE chats (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  title TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  chat_id INTEGER REFERENCES chats(id),
  user_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  role VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- API usage tracking
CREATE TABLE api_usage (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  endpoint VARCHAR(100),
  model_used VARCHAR(100),
  tokens_used INTEGER,
  cost DECIMAL(10, 6),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Support

For issues, check:
1. Server logs in the terminal
2. Browser console for client-side errors
3. Network tab in DevTools for API responses
