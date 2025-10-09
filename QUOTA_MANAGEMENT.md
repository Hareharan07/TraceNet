# Vertex AI Quota Management Guide

## 🔴 Quota Error Explained

The error you encountered:
```
Quota exceeded for aiplatform.googleapis.com/generate_content_requests_per_minute_per_project_per_base_model
```

This means you've hit the **free tier limit** for Vertex AI multimodal embeddings.

## 📊 Default Quotas

### Vertex AI (Free Tier)
| Model | Requests/Minute | Requests/Day |
|-------|-----------------|--------------|
| Multimodal Embedding | 5 | 1,000 |
| Gemini 1.5 Pro | 2 | 50 |
| Gemini 1.5 Flash | 15 | 1,500 |

### Google AI (Free Tier)
| Model | Requests/Minute | Requests/Day |
|-------|-----------------|--------------|
| Gemini 1.5 Flash | 15 | 1,500 |
| Gemini 1.5 Pro | 2 | 50 |
| Gemini Pro | 60 | Unlimited* |

*Subject to fair use policy

## ✅ Solutions Implemented

### 1. **Auto-Switched to Google AI** ✨

I've updated your embeddings API to use **Google AI instead of Vertex AI** by default:

**Benefits:**
- ✅ Higher free quota (15 req/min vs 5 req/min)
- ✅ No Vertex AI billing required
- ✅ Same functionality for most use cases
- ✅ Uses Gemini to analyze images and generate descriptions

**How it works:**
1. Image → Gemini Vision analyzes it
2. Description → Converted to embeddings
3. Works for similarity search and image understanding

**To enable:** Already set in `.env.local`
```bash
USE_GOOGLE_AI_FOR_EMBEDDINGS='true'
```

### 2. **Vertex AI Still Available**

If you need true multimodal embeddings and increase quota:

```bash
USE_GOOGLE_AI_FOR_EMBEDDINGS='false'
```

Then request quota increase:
1. Go to: https://console.cloud.google.com/iam-admin/quotas
2. Filter: "aiplatform.googleapis.com/generate_content_requests"
3. Select quota → Click "EDIT QUOTAS"
4. Request increase (e.g., 60 requests/minute)
5. Justify: "Production application needs higher throughput"

## 🎯 Best Practices

### Rate Limiting
```javascript
// Add delay between requests
await new Promise(resolve => setTimeout(resolve, 5000)); // 5 second delay
```

### Batch Processing
```javascript
// Process images in batches
const batchSize = 4; // Stay under 5/min limit
for (let i = 0; i < images.length; i += batchSize) {
  const batch = images.slice(i, i + batchSize);
  await Promise.all(batch.map(processImage));
  await new Promise(resolve => setTimeout(resolve, 60000)); // Wait 1 minute
}
```

### Caching
```javascript
// Cache embeddings to avoid re-processing
const cacheKey = `embedding:${imageUrl}`;
let embedding = await redis.get(cacheKey);
if (!embedding) {
  embedding = await generateEmbedding(imageUrl);
  await redis.set(cacheKey, embedding, 'EX', 86400); // Cache 24 hours
}
```

## 🔄 Switching Between APIs

### Use Google AI (Default - Recommended)
```bash
# .env.local
USE_GOOGLE_AI_FOR_EMBEDDINGS='true'
```

**Pros:**
- Higher free quota
- No billing required
- Good for most use cases

**Cons:**
- Embeddings derived from text descriptions
- Not true multimodal embeddings

### Use Vertex AI
```bash
# .env.local
USE_GOOGLE_AI_FOR_EMBEDDINGS='false'
```

**Pros:**
- True multimodal embeddings
- Better accuracy for image similarity
- Direct vector representation

**Cons:**
- Very low free quota (5/min)
- Requires quota increase for production
- Requires billing enabled

## 💰 Cost Comparison

### Google AI (Current Setup)
- **Free Tier:** 15 requests/minute
- **Cost:** $0 (using free tier)
- **Use Case:** Development, low-volume production

### Vertex AI (After Quota Increase)
- **Free Tier:** 5 requests/minute
- **Paid:** Need to enable billing
- **Cost:** ~$0.0002 per embedding
- **Use Case:** High-accuracy requirements, high volume

## 🚀 Recommended Workflow

### Phase 1: Development (Current - Google AI)
```bash
USE_GOOGLE_AI_FOR_EMBEDDINGS='true'
```
- Use Google AI for testing
- No billing required
- 15 requests/minute sufficient

### Phase 2: Production (If Needed - Vertex AI)
1. Enable billing on Google Cloud
2. Request quota increase to 60/min
3. Switch flag:
   ```bash
   USE_GOOGLE_AI_FOR_EMBEDDINGS='false'
   ```
4. Implement rate limiting
5. Add caching layer

## 📈 Quota Increase Request Template

**Subject:** Quota Increase Request - Vertex AI Multimodal Embeddings

**Message:**
```
Hello Google Cloud Support,

I request a quota increase for the following:

Project ID: genaiscar
Service: aiplatform.googleapis.com
Quota: generate_content_requests_per_minute_per_project_per_base_model
Model: multimodalembedding@001
Current Limit: 5 requests/minute
Requested Limit: 60 requests/minute

Justification:
We are developing a production application that uses multimodal embeddings 
for image search and similarity matching. Our application requires processing 
multiple user requests concurrently, and the current 5 req/min limit is 
insufficient for our user base.

Expected usage: ~1000 requests/hour during peak hours
Use case: Image understanding and semantic search

Thank you for your consideration.
```

## 🧪 Testing Current Setup

Try the test page now with Google AI:
```bash
http://localhost:3000/test-multimodal
```

It should work without quota errors! 🎉

## 📊 Monitoring Usage

Check your quota usage:
1. Go to: https://console.cloud.google.com/iam-admin/quotas
2. Filter by service: "Vertex AI API"
3. Monitor: Current usage vs. limit

## ❓ FAQ

**Q: Will Google AI embeddings work for similarity search?**
A: Yes! They work well for most use cases. The embeddings are generated from Gemini's image descriptions.

**Q: Should I request quota increase?**
A: Only if you need >15 requests/minute or require true multimodal embeddings for research purposes.

**Q: Can I mix both APIs?**
A: Yes! Use Google AI for most requests, and Vertex AI for critical ones requiring highest accuracy.

**Q: How do I know which API is being used?**
A: Check the response `method` field:
```json
{
  "success": true,
  "method": "google-ai"  // or "vertex-ai"
}
```

---

**Current Status:** ✅ Using Google AI (no quota issues)

Test it now at: `http://localhost:3000/test-multimodal`
