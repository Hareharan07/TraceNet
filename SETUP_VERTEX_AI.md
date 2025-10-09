# Setting Up Vertex AI with Service Account

You have a service account: `vertex-express@genaiscar.iam.gserviceaccount.com`

## Steps to Set Up Vertex AI:

### 1. Download Service Account Key

1. Go to Google Cloud Console: https://console.cloud.google.com
2. Select your project: `genaiscar`
3. Go to **IAM & Admin** > **Service Accounts**
4. Find: `vertex-express@genaiscar.iam.gserviceaccount.com`
5. Click the **three dots** (⋮) on the right
6. Click **Manage Keys**
7. Click **Add Key** > **Create New Key**
8. Select **JSON** format
9. Click **Create** - a JSON file will download

### 2. Place the Key File

1. Move the downloaded JSON file to your project folder:
   ```bash
   mv ~/Downloads/genaiscar-*.json /Users/rahulkarthikt/Documents/genai/google-cloud-key.json
   ```

2. Add it to .gitignore:
   ```bash
   echo "google-cloud-key.json" >> .gitignore
   ```

### 3. Update .env.local

Add this line:
```bash
GOOGLE_APPLICATION_CREDENTIALS='./google-cloud-key.json'
```

### 4. Install Required Package

```bash
npm install @google-cloud/aiplatform
```

### 5. Switch Back to Vertex AI Code

I can help you switch the code back to use Vertex AI instead of the simple Google AI API.

---

## OR: Use Simple Google AI API (Easier)

If you want the simpler solution:

1. Go to: https://aistudio.google.com/app/apikey
2. Create an API key (starts with `AIza...`)
3. Update GOOGLE_AI_API_KEY in .env.local
4. Done! No service accounts needed.

---

**Which option do you prefer?**
- Type "vertex" if you want to use Vertex AI with the service account
- Type "simple" if you want to use the simple Google AI API
