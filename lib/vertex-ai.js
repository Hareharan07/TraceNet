// Google Cloud Vertex AI Service
import { VertexAI } from '@google-cloud/vertexai';

class VertexAIService {
  constructor() {
    this.vertexAI = new VertexAI({
      project: process.env.GOOGLE_CLOUD_PROJECT_ID,
      location: process.env.GOOGLE_CLOUD_LOCATION || 'us-central1',
    });

    // Initialize models
    this.geminiModel = this.vertexAI.preview.getGenerativeModel({
      model: process.env.VERTEX_AI_MODEL_GEMINI || 'gemini-1.5-pro',
      generation_config: {
        max_output_tokens: 8192,
        temperature: 0.7,
        top_p: 0.8,
      },
    });

    this.imagenModel = this.vertexAI.preview.getGenerativeModel({
      model: process.env.VERTEX_AI_MODEL_IMAGEN || 'imagen-3.0-generate-001',
    });
  }

  // Text generation with Gemini
  async generateText(prompt, options = {}) {
    try {
      const request = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generation_config: {
          max_output_tokens: options.maxTokens || 2048,
          temperature: options.temperature || 0.7,
          top_p: options.topP || 0.8,
        },
      };

      const result = await this.geminiModel.generateContent(request);
      const response = await result.response;
      
      if (response.candidates && response.candidates.length > 0) {
        return response.candidates[0].content.parts[0].text;
      }
      
      throw new Error('No response generated');
    } catch (error) {
      console.error('Vertex AI text generation error:', error);
      throw new Error(`Failed to generate text: ${error.message}`);
    }
  }

  // Chat conversation with context
  async generateChat(messages, options = {}) {
    try {
      // Convert message format for Vertex AI
      const vertexMessages = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const chat = this.geminiModel.startChat({
        history: vertexMessages.slice(0, -1),
        generation_config: {
          max_output_tokens: options.maxTokens || 4096,
          temperature: options.temperature || 0.7,
          top_p: options.topP || 0.8,
        },
      });

      const lastMessage = vertexMessages[vertexMessages.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      const response = await result.response;
      
      if (response.candidates && response.candidates.length > 0) {
        return response.candidates[0].content.parts[0].text;
      }
      
      throw new Error('No chat response generated');
    } catch (error) {
      console.error('Vertex AI chat error:', error);
      throw new Error(`Failed to generate chat response: ${error.message}`);
    }
  }

  // Image generation with Imagen
  async generateImage(prompt, options = {}) {
    try {
      const request = {
        contents: [{
          role: 'user',
          parts: [{
            text: `Generate an image: ${prompt}`
          }]
        }],
        generation_config: {
          response_mime_type: 'application/json',
        },
      };

      const result = await this.imagenModel.generateContent(request);
      const response = await result.response;
      
      return response;
    } catch (error) {
      console.error('Vertex AI image generation error:', error);
      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }

  // Text analysis and sentiment
  async analyzeText(text, analysisType = 'sentiment') {
    try {
      let prompt;
      
      switch (analysisType) {
        case 'sentiment':
          prompt = `Analyze the sentiment of this text and return a JSON response with sentiment (positive/negative/neutral) and confidence score (0-1): "${text}"`;
          break;
        case 'summary':
          prompt = `Provide a concise summary of this text: "${text}"`;
          break;
        case 'keywords':
          prompt = `Extract key topics and keywords from this text as a JSON array: "${text}"`;
          break;
        default:
          prompt = `Analyze this text: "${text}"`;
      }

      return await this.generateText(prompt);
    } catch (error) {
      console.error('Text analysis error:', error);
      throw new Error(`Failed to analyze text: ${error.message}`);
    }
  }

  // Code generation and assistance
  async generateCode(description, language = 'javascript', options = {}) {
    try {
      const prompt = `Generate ${language} code for the following requirement:
${description}

Requirements:
- Write clean, well-commented code
- Follow best practices for ${language}
- Include error handling where appropriate
- ${options.framework ? `Use ${options.framework} framework` : ''}

Code:`;

      return await this.generateText(prompt, options);
    } catch (error) {
      console.error('Code generation error:', error);
      throw new Error(`Failed to generate code: ${error.message}`);
    }
  }

  // Translation service
  async translateText(text, targetLanguage, sourceLanguage = 'auto') {
    try {
      const prompt = `Translate the following text from ${sourceLanguage} to ${targetLanguage}:
"${text}"

Translation:`;

      return await this.generateText(prompt);
    } catch (error) {
      console.error('Translation error:', error);
      throw new Error(`Failed to translate text: ${error.message}`);
    }
  }
}

// Singleton instance
const vertexAIService = new VertexAIService();

export default vertexAIService;

// Named exports for specific functions
export const {
  generateText,
  generateChat,
  generateImage,
  analyzeText,
  generateCode,
  translateText
} = vertexAIService;
