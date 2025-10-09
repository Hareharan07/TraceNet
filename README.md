# 🤖 GenAI - Advanced Multimodal AI Platform

> A cutting-edge Next.js application powered by Google AI & Vertex AI, featuring multimodal chat, vision AI, speech processing, and real-time communication.

![Next.js](https://img.shields.io/badge/Next.js-15.5.4-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.1.0-blue?logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwindcss)
![Google AI](https://img.shields.io/badge/Google_AI-Gemini_2.0-4285f4?logo=google)

## ✨ Features

### 🎯 Core Capabilities
- **💬 AI Chat** - Intelligent conversations powered by Google Gemini models (2.0-flash, flash-latest, pro-latest)
- **🖼️ Vision AI** - Image analysis and understanding with multimodal embeddings
- **🎤 Speech Recognition** - Real-time voice input via Google Cloud Speech-to-Text
- **🔊 Text-to-Speech** - Natural voice synthesis with Google Cloud TTS
- **🌍 Translation** - Multi-language support with Google Cloud Translate
- **📸 Image Generation** - Create images using Google's Imagen AI
- **☁️ Cloud Storage** - Seamless file uploads via Cloudinary integration

### 🚀 Advanced Features
- **Smart Model Fallback** - Automatic retry with exponential backoff across multiple AI models
- **Chat History** - Persistent conversations stored in Neon PostgreSQL
- **Delete Conversations** - Clean chat management with one-click deletion
- **Drag & Drop Upload** - Intuitive file upload for images
- **Real-time Updates** - Live chat interface with instant responses
- **Animated UI** - Beautiful Vanta.js backgrounds with Three.js integration

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.5.4 with Turbopack ⚡
- **UI Library**: React 19.1.0
- **Styling**: Tailwind CSS 4
- **Animation**: Three.js + Vanta.js
- **State Management**: React Hooks

### Backend & APIs
- **AI Models**: 
  - Google AI (Gemini 2.0-flash, flash-latest, pro-latest)
  - Vertex AI (Gemini 2.5-flash-lite, 2.5-flash, 2.5-pro)
- **Database**: Neon PostgreSQL (serverless)
- **Cloud Services**:
  - Google Cloud Vision AI
  - Google Cloud Speech-to-Text
  - Google Cloud Text-to-Speech
  - Google Cloud Translate
  - Google Cloud Storage
- **Media Storage**: Cloudinary

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Google AI API Key ([Get it here](https://aistudio.google.com/app/apikey))
- Vertex AI API Key (optional, for advanced features)
- Neon Database Account
- Cloudinary Account (for image uploads)

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/rahul180306/genai.git
cd genai
npm install
```

### 2. Environment Setup
Create `.env.local` file:
```env
# Google AI
GOOGLE_AI_API_KEY=your_google_ai_key_here
VERTEX_AI_API_KEY=your_vertex_ai_key_here

# Database
DATABASE_URL=your_neon_postgresql_url

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Database Setup
```bash
# Run schema.sql in your Neon database
psql $DATABASE_URL -f schema.sql
```

### 4. Run Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) 🎉

## 📁 Project Structure

```
genai/
├── app/
│   ├── api/                    # API routes
│   │   ├── chat/              # Chat endpoints (GET, POST, DELETE)
│   │   ├── embeddings/        # Multimodal embeddings
│   │   └── chat-multimodal/   # Vision chat
│   ├── chat/                  # Main chat interface
│   ├── test-multimodal/       # Multimodal testing page
│   ├── image-generator/       # Image generation UI
│   ├── live/                  # Real-time features
│   └── globals.css            # Global styles
├── database/                   # DB utilities
├── lib/                       # Shared libraries
├── scripts/                   # Utility scripts
└── public/                    # Static assets
```

## 🎨 Key Features Explained

### Smart AI Retry Logic
The application implements intelligent retry mechanisms:
- **Exponential Backoff**: Waits 1s, 2s, 4s between retries
- **Model Fallback**: Automatically tries alternative models if primary fails
- **Error Handling**: User-friendly error messages with actionable suggestions

### Multimodal Capabilities
- Upload images via drag-and-drop or file picker
- Generate embeddings from images and text
- Vision-based chat understanding
- Context-aware responses

### Database Schema
- **users**: User authentication and profiles
- **chats**: Conversation threads
- **messages**: Chat history with roles (user/assistant)
- **api_usage**: Track API consumption

## 🔧 Available Scripts

```bash
npm run dev      # Start development server (Turbopack)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## 🌟 API Endpoints

### Chat API
- `POST /api/chat` - Send message, get AI response
- `GET /api/chat?userId=X` - Get user's chats
- `GET /api/chat?userId=X&chatId=Y` - Get chat messages
- `DELETE /api/chat?chatId=X` - Delete conversation

### Multimodal API
- `POST /api/embeddings` - Generate image/text embeddings
- `POST /api/chat-multimodal` - Vision-based chat

## 🔐 Security

- API keys stored in `.env.local` (never committed)
- Server-side API calls (keys not exposed to client)
- Input validation on all endpoints
- SQL injection protection with parameterized queries

## 🐛 Troubleshooting

### API Key Issues
```
⚠️ Google AI API Key is not configured
→ Visit: https://aistudio.google.com/app/apikey
```

### Model Errors
```
404 Model not found
→ Updated to use: gemini-2.0-flash, gemini-flash-latest, gemini-pro-latest
```

### Styling Issues
```
UI missing → Check tailwind.config.js and postcss.config.js exist
```

## 📝 License

This project is private and proprietary.

## 👨‍💻 Author

**Rahul KarthiK**
- GitHub: [@rahul180306](https://github.com/rahul180306)
**Shankesh Raja**
- GitHub:[@Shankesh05](https://github.com/Shankesh05)
**Srinidhi R**
- GitHub:[@Sri-1660](https://github.com/Sri-1660)
**Hareharan**
- GitHub:[@Hareharan07](https://github.com/Hareharan07)

## 🙏 Acknowledgments

- Google AI & Vertex AI for powerful AI models
- Neon for serverless PostgreSQL
- Cloudinary for media management
- Vercel for Next.js framework

---

Built with ❤️ using Next.js, Google AI, and modern web technologies
