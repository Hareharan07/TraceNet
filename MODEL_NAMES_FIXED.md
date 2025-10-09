# Google AI Model Names Reference (Updated)

## ✅ FIXED: Model Name Error

**Error:** `models/gemini-1.5-flash is not found for API version v1beta`

**Solution:** Added `-latest` suffix to model names

## 🎯 Correct Model Names

### For Google AI API (v1beta)

| Model | Correct Name | Use Case |
|-------|--------------|----------|
| Gemini 1.5 Flash | `gemini-1.5-flash-latest` ✅ | Fast, efficient, vision |
| Gemini 1.5 Pro | `gemini-1.5-pro-latest` ✅ | Higher quality, vision |
| Gemini Pro | `gemini-pro` ✅ | Text only, reliable |
| Gemini Pro Vision | `gemini-pro-vision` ✅ | Legacy vision model |

### ❌ Incorrect Names (Don't Use)

- ~~`gemini-1.5-flash`~~ - Missing `-latest`
- ~~`gemini-1.5-pro`~~ - Missing `-latest`
- ~~`gemini-flash`~~ - Wrong format
- ~~`gemini-pro-1.5`~~ - Wrong order

## 🔄 Updated Fallback Chain

### Embeddings API
```
1. gemini-1.5-flash-latest (primary)
2. gemini-1.5-pro-latest (fallback)
3. gemini-pro-vision (fallback)
```

### Chat API
```
1. gemini-1.5-flash-latest (primary)
2. gemini-1.5-pro-latest (fallback)
3. gemini-pro (fallback)
```

## 📝 What Changed

### Before (Broken)
```javascript
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`;
```

### After (Fixed)
```javascript
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent`;
```

## 🧪 How to Test

Visit: `http://localhost:3000/test-multimodal`

1. Select a sample image or enter URL
2. Add descriptive text
3. Click "Generate Embeddings" or "Ask About Image"
4. Should work without 404 errors! ✅

## 📊 Model Capabilities

### gemini-1.5-flash-latest
- ✅ Text generation
- ✅ Vision (images)
- ✅ Fast responses
- ✅ 15 requests/minute (free)
- Best for: Most use cases

### gemini-1.5-pro-latest
- ✅ Text generation
- ✅ Vision (images)
- ✅ Higher quality
- ⚠️ 2 requests/minute (free)
- Best for: Quality-critical tasks

### gemini-pro
- ✅ Text generation
- ❌ No vision
- ✅ Reliable fallback
- ✅ 60 requests/minute (free)
- Best for: Text-only fallback

## 🔍 Verify Model Names

To check available models:
```bash
curl "https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY"
```

Or in browser:
```
https://generativelanguage.googleapis.com/v1beta/models?key=YOUR_API_KEY
```

## 🚨 Common Errors & Solutions

### Error: "model not found"
**Cause:** Wrong model name
**Solution:** Use `-latest` suffix

### Error: "method not supported"
**Cause:** Model doesn't support vision
**Solution:** Falls back to next model automatically

### Error: "quota exceeded"
**Cause:** Too many requests
**Solution:** Wait or use different model

## ✅ Automatic Fallback

Both APIs now have smart fallback:
1. Try primary model
2. If 404, skip to next model immediately
3. If other error, retry with exponential backoff
4. Try all models in chain
5. Return best result or detailed error

## 📚 References

- [Google AI Model List](https://ai.google.dev/models/gemini)
- [API Documentation](https://ai.google.dev/api/rest)
- [Model Names Guide](https://ai.google.dev/gemini-api/docs/models/gemini)

## 🎉 Status

✅ **Model names fixed**
✅ **Fallback chain updated**
✅ **Smart retry logic added**
✅ **Ready to test!**

Test now at: `http://localhost:3000/test-multimodal`
