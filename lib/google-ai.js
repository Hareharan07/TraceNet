// Google AI API Service (using API Key instead of Vertex AI)
class GoogleAIService {
  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY;
    // Use the correct Google AI API endpoint (Generative AI, not AI Platform)
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
  }

  // Text generation with Gemini
  async generateText(prompt, options = {}) {
    try {
      const model = options.model || 'gemini-pro';
      const url = `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            maxOutputTokens: options.maxTokens || 2048,
            temperature: options.temperature || 0.7,
            topP: options.topP || 0.8,
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates.length > 0) {
        const content = data.candidates[0].content;
        if (content.parts && content.parts.length > 0) {
          return content.parts[0].text;
        }
      }
      
      throw new Error('No response generated');
    } catch (error) {
      console.error('Google AI text generation error:', error);
      throw new Error(`Failed to generate text: ${error.message}`);
    }
  }

  // Chat conversation with context
  async generateChat(messages, options = {}) {
    try {
      const model = options.model || 'gemini-pro';
      const url = `${this.baseUrl}/${model}:generateContent?key=${this.apiKey}`;

      // Convert message format for Google AI
      const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: contents,
          generationConfig: {
            maxOutputTokens: options.maxTokens || 4096,
            temperature: options.temperature || 0.7,
            topP: options.topP || 0.8,
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates.length > 0) {
        const content = data.candidates[0].content;
        if (content.parts && content.parts.length > 0) {
          return content.parts[0].text;
        }
      }
      
      throw new Error('No chat response generated');
    } catch (error) {
      console.error('Google AI chat error:', error);
      throw new Error(`Failed to generate chat response: ${error.message}`);
    }
  }

  // Code generation
  async generateCode(description, language = 'javascript', options = {}) {
    try {
      const prompt = `Generate ${language} code for the following requirement:
${description}

Requirements:
- Write clean, well-commented code
- Follow best practices for ${language}
- Include error handling where appropriate
${options.framework ? `- Use ${options.framework} framework` : ''}

Code:`;

      return await this.generateText(prompt, options);
    } catch (error) {
      console.error('Code generation error:', error);
      throw new Error(`Failed to generate code: ${error.message}`);
    }
  }

  // Text analysis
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

  // Translation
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
const googleAIService = new GoogleAIService();

export default googleAIService;

// Named exports for specific functions
export const {
  generateText,
  generateChat,
  generateCode,
  analyzeText,
  translateText
} = googleAIService;
