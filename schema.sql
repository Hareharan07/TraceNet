-- Create users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create profiles table (linked to users)
CREATE TABLE profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255),
  bio TEXT,
  profile_image_url VARCHAR(500),  -- URL to image stored in Cloudinary
  location VARCHAR(255),
  website VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chats table for GenAI conversations
CREATE TABLE chats (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table (linked to chats)
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  chat_id INTEGER REFERENCES chats(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  role VARCHAR(50) DEFAULT 'user',  -- e.g., 'user', 'assistant'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents table for RAG (Retrieval Augmented Generation)
CREATE TABLE documents (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER,
  file_type VARCHAR(100),
  file_url VARCHAR(500),  -- Cloudinary URL for document
  status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP
);

-- AI models configuration
CREATE TABLE ai_models (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  provider VARCHAR(50) NOT NULL, -- vertex-ai, openai, etc.
  model_id VARCHAR(100) NOT NULL,
  description TEXT,
  max_tokens INTEGER,
  cost_per_token DECIMAL(10,8),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User preferences and settings for AI
CREATE TABLE user_preferences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  preferred_model VARCHAR(100),
  temperature DECIMAL(3,2) DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 2048,
  system_prompt TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API usage tracking for cost management
CREATE TABLE api_usage (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  endpoint VARCHAR(100) NOT NULL,
  model_used VARCHAR(100),
  tokens_used INTEGER,
  cost DECIMAL(10,6),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Image generations table
CREATE TABLE image_generations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  style VARCHAR(100),
  size VARCHAR(20),
  image_url TEXT,  -- Changed from VARCHAR(500) to TEXT for long URLs
  model_used VARCHAR(100),
  cost DECIMAL(10,6),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_chats_user_id ON chats(user_id);
CREATE INDEX idx_messages_chat_id ON messages(chat_id);
CREATE INDEX idx_documents_user_id ON documents(user_id);
CREATE INDEX idx_api_usage_user_id ON api_usage(user_id);
CREATE INDEX idx_api_usage_created_at ON api_usage(created_at);
CREATE INDEX idx_image_generations_user_id ON image_generations(user_id);

-- Insert default AI models
INSERT INTO ai_models (name, provider, model_id, description, max_tokens) VALUES
('Gemini 1.5 Pro', 'vertex-ai', 'gemini-1.5-pro', 'Google Gemini 1.5 Pro for advanced text generation', 8192),
('Gemini Pro Vision', 'vertex-ai', 'gemini-pro-vision', 'Google Gemini Pro with vision capabilities', 4096),
('PaLM 2', 'vertex-ai', 'text-bison@002', 'Google PaLM 2 text generation model', 8192),
('Imagen 3.0', 'vertex-ai', 'imagen-3.0-generate-001', 'Google Imagen 3.0 for image generation', null),
('Claude 3', 'vertex-ai', 'claude-3-sonnet@20240229', 'Anthropic Claude 3 via Vertex AI', 4096);
