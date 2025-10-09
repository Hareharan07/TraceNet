# How to Get a Valid Google AI API Key

## Steps:

1. **Go to Google AI Studio**
   - Visit: https://aistudio.google.com/app/apikey
   - Or: https://makersuite.google.com/app/apikey

2. **Sign in with your Google Account**
   - Use any Gmail account

3. **Create API Key**
   - Click "Get API Key" or "Create API Key in new project"
   - The key will start with `AIza...`

4. **Copy the API Key**
   - Copy the entire key

5. **Update .env.local**
   - Open `/Users/rahulkarthikt/Documents/genai/.env.local`
   - Find the line: `GOOGLE_AI_API_KEY='...'`
   - Replace the value with your new API key
   - Example: `GOOGLE_AI_API_KEY='AIzaSyA_YOUR_NEW_KEY_HERE'`

6. **Restart the Server**
   - Stop the current server (Ctrl+C in terminal)
   - Run: `npm run dev`

7. **Test the Chat**
   - Go to http://localhost:3000/chat
   - Send a message
   - You should get a real AI response

## Note:
The key you provided `AQ.Ab8RN6...` is NOT a Google AI API key.
It appears to be from a different service (possibly GitKraken or another tool).

Google AI API keys always start with `AIza` followed by many characters.
