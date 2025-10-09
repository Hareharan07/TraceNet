-- Vertex AI Multimodal Database Schema Updates
-- Run this in your Neon PostgreSQL console

-- Add metadata column to messages table for storing image URLs and other data
ALTER TABLE messages ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Create index for better query performance on metadata
CREATE INDEX IF NOT EXISTS idx_messages_metadata ON messages USING gin(metadata);

-- Create embeddings table for vector storage (optional, for future use)
CREATE TABLE IF NOT EXISTS embeddings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content_type VARCHAR(50) NOT NULL, -- 'image', 'text', 'multimodal'
  content_url TEXT, -- URL to image or content
  embedding_vector FLOAT8[], -- Array of embedding values
  embedding_dimension INTEGER DEFAULT 128,
  metadata JSONB, -- Additional data (captions, tags, etc.)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_embeddings_user_id ON embeddings(user_id);

-- Create index on content_type
CREATE INDEX IF NOT EXISTS idx_embeddings_content_type ON embeddings(content_type);

-- Create index on metadata for JSON queries
CREATE INDEX IF NOT EXISTS idx_embeddings_metadata ON embeddings USING gin(metadata);

-- Sample queries after setup:

-- Find messages with images
-- SELECT * FROM messages WHERE metadata->>'imageUrl' IS NOT NULL;

-- Find embeddings for a specific user
-- SELECT * FROM embeddings WHERE user_id = 1 ORDER BY created_at DESC;

-- Calculate cosine similarity between embeddings (requires pgvector extension)
-- SELECT embedding_vector <=> '[0.1, 0.2, 0.3, ...]'::vector as distance
-- FROM embeddings ORDER BY distance LIMIT 10;
