const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

class AgriculturalAI {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.initializeAI();
  }

  initializeAI() {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        logger.warn('GEMINI_API_KEY not found in environment variables');
        return;
      }
      
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      logger.info('Gemini AI initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Gemini AI:', error);
    }
  }

  async getAgriculturalAnswer(question) {
    if (!this.model) {
      return this.getFallbackAnswer(question);
    }

    try {
      const prompt = `You are an agricultural expert. Answer this farming question in a helpful, practical way. Keep the response concise (2-3 sentences) and actionable. Question: ${question}`;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const answer = response.text();
      
      return answer.trim();
    } catch (error) {
      logger.error('Error getting AI response:', error);
      return this.getFallbackAnswer(question);
    }
  }

  getFallbackAnswer(question) {
    const lowerQuestion = question.toLowerCase();
    
    // Pesticide responses
    if (lowerQuestion.includes('pesticide') || lowerQuestion.includes('insecticide')) {
      if (lowerQuestion.includes('wheat') && lowerQuestion.includes('rust')) {
        return '🌾 For wheat rust, use fungicides like Propiconazole or Tebuconazole. Apply at early infection stage. Follow label instructions for dosage.';
      }
      if (lowerQuestion.includes('aphid')) {
        return '🐛 For aphids, use Imidacloprid or Thiamethoxam. Spray during early morning or evening. Monitor regularly for effectiveness.';
      }
      return '🧪 Please specify the crop and pest for accurate pesticide recommendations. Always follow safety guidelines when applying chemicals.';
    }
    
    // Fertilizer responses
    if (lowerQuestion.includes('fertilizer') || lowerQuestion.includes('nutrient')) {
      return '🌱 Use balanced NPK fertilizers based on soil test results. Apply nitrogen in split doses for better uptake and reduced losses.';
    }
    
    // Disease responses
    if (lowerQuestion.includes('disease') || lowerQuestion.includes('fungus')) {
      return '🦠 Identify the specific disease first. Use preventive fungicides and ensure proper crop rotation. Maintain field hygiene.';
    }
    
    // Irrigation responses
    if (lowerQuestion.includes('water') || lowerQuestion.includes('irrigation')) {
      return '💧 Water crops during early morning or evening. Use drip irrigation for water efficiency. Monitor soil moisture regularly.';
    }
    
    // Seed responses
    if (lowerQuestion.includes('seed') || lowerQuestion.includes('variety')) {
      return '🌰 Choose certified seeds suitable for your climate zone. Consider disease-resistant varieties and local recommendations.';
    }
    
    // General farming
    return '🚜 I\'m here to help with agricultural questions! Ask about pesticides, fertilizers, diseases, irrigation, or crop management.';
  }

  isAgriculturalQuestion(message) {
    const agriculturalKeywords = [
      'pesticide', 'insecticide', 'fungicide', 'herbicide',
      'fertilizer', 'nutrient', 'nitrogen', 'phosphorus', 'potassium',
      'crop', 'plant', 'farming', 'agriculture', 'cultivation',
      'disease', 'pest', 'insect', 'fungus', 'virus',
      'seed', 'variety', 'hybrid', 'germination',
      'irrigation', 'water', 'drought', 'rainfall',
      'soil', 'ph', 'organic', 'compost',
      'wheat', 'rice', 'corn', 'cotton', 'sugarcane',
      'rust', 'blight', 'aphid', 'bollworm', 'thrips'
    ];
    
    const lowerMessage = message.toLowerCase();
    return agriculturalKeywords.some(keyword => lowerMessage.includes(keyword));
  }
}

module.exports = AgriculturalAI;