# Enable Vertex AI API for Your Project

Your service account is configured correctly, but the **Vertex AI API** needs to be enabled in your Google Cloud project.

## Quick Fix - Enable Vertex AI API

### Method 1: Direct Link (Fastest)
Click this link to enable the Vertex AI API for your project:

**https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=genaiscar**

1. Click the link above
2. Click the **"ENABLE"** button
3. Wait for it to activate (takes ~30 seconds)
4. Refresh your chat page and try again

### Method 2: Manual Steps

1. Go to Google Cloud Console: https://console.cloud.google.com
2. Select your project: **genaiscar**
3. Go to **APIs & Services** > **Library**
4. Search for **"Vertex AI API"**
5. Click on it
6. Click **ENABLE**

## After Enabling the API

Once enabled, restart your Next.js server:

```bash
# Stop the current server (Ctrl+C in terminal)
# Then run:
npm run dev
```

Then test your chat at: http://localhost:3000/chat

## Verify It's Working

The chat should now respond with actual AI-generated messages instead of error messages.

## Current Status

✅ Service account configured: `vertex-express@genaiscar.iam.gserviceaccount.com`
✅ Service account key file: `genaiscar-4f72e3bfe684.json`
✅ Environment variables set
❌ **Vertex AI API not enabled** ← Fix this now!

## Alternative: Use Simple Google AI API

If you don't want to use Vertex AI, you can use the simpler Google AI API instead:

1. Go to: https://aistudio.google.com/app/apikey
2. Create an API key
3. Update `.env.local`:
   ```bash
   GOOGLE_AI_API_KEY='your_key_here'
   ```
4. I can switch the code back to use the simple API

---

**Recommended:** Enable Vertex AI API (more powerful, better for production)
