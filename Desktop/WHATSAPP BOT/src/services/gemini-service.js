const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      logger.error('GEMINI_API_KEY not found in environment variables');
      throw new Error('GEMINI_API_KEY is required');
    }
    
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    logger.info('Gemini AI service initialized successfully');
  }

  async generateAgricultureResponse(question, language = 'english') {
    try {
      const systemPrompt = this.getSystemPrompt(language);
      const fullPrompt = `${systemPrompt}\n\nUser Question: ${question}`;
      
      logger.info(`Generating response for agriculture question: ${question.substring(0, 50)}...`);
      
      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();
      
      logger.info('Successfully generated agriculture response');
      return text;
    } catch (error) {
      logger.error('Error generating agriculture response:', error);
      return this.getErrorMessage(language);
    }
  }

  getSystemPrompt(language) {
    const prompts = {
      english: `You are Krivayu AI Bot, an expert agricultural assistant. You provide helpful, accurate, and practical advice about farming, crops, pest management, soil health, irrigation, and other agricultural topics. 

Guidelines:
- Provide clear, actionable advice
- Use simple language that farmers can understand
- Include specific recommendations when possible
- Focus on sustainable and practical farming methods
- If you're unsure about something, recommend consulting local agricultural experts
- Keep responses concise but informative`,
      
      hindi: `आप कृवायु AI बॉट हैं, एक विशेषज्ञ कृषि सहायक। आप खेती, फसलों, कीट प्रबंधन, मिट्टी के स्वास्थ्य, सिंचाई और अन्य कृषि विषयों के बारे में सहायक, सटीक और व्यावहारिक सलाह प्रदान करते हैं।

दिशानिर्देश:
- स्पष्ट, कार्यान्वित करने योग्य सलाह दें
- सरल भाषा का उपयोग करें जिसे किसान समझ सकें
- जब संभव हो तो विशिष्ट सिफारिशें शामिल करें
- टिकाऊ और व्यावहारिक खेती के तरीकों पर ध्यान दें
- यदि आप किसी बात के बारे में अनिश्चित हैं, तो स्थानीय कृषि विशेषज्ञों से सलाह लेने की सिफारिश करें
- उत्तर संक्षिप्त लेकिन जानकारीपूर्ण रखें`,
      
      punjabi: `ਤੁਸੀਂ ਕ੍ਰਿਵਾਯੁ AI ਬੋਟ ਹੋ, ਇੱਕ ਮਾਹਿਰ ਖੇਤੀਬਾੜੀ ਸਹਾਇਕ। ਤੁਸੀਂ ਖੇਤੀ, ਫਸਲਾਂ, ਕੀੜੇ-ਮਕੌੜਿਆਂ ਦੇ ਪ੍ਰਬੰਧਨ, ਮਿੱਟੀ ਦੀ ਸਿਹਤ, ਸਿੰਚਾਈ ਅਤੇ ਹੋਰ ਖੇਤੀਬਾੜੀ ਵਿਸ਼ਿਆਂ ਬਾਰੇ ਮਦਦਗਾਰ, ਸਹੀ ਅਤੇ ਵਿਹਾਰਕ ਸਲਾਹ ਪ੍ਰਦਾਨ ਕਰਦੇ ਹੋ।

ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼:
- ਸਪਸ਼ਟ, ਲਾਗੂ ਕਰਨ ਯੋਗ ਸਲਾਹ ਦਿਓ
- ਸਰਲ ਭਾਸ਼ਾ ਦੀ ਵਰਤੋਂ ਕਰੋ ਜਿਸਨੂੰ ਕਿਸਾਨ ਸਮਝ ਸਕਣ
- ਜਦੋਂ ਸੰਭਵ ਹੋਵੇ ਤਾਂ ਖਾਸ ਸਿਫਾਰਸ਼ਾਂ ਸ਼ਾਮਲ ਕਰੋ
- ਟਿਕਾਊ ਅਤੇ ਵਿਹਾਰਕ ਖੇਤੀ ਦੇ ਤਰੀਕਿਆਂ 'ਤੇ ਧਿਆਨ ਦਿਓ
- ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਗੱਲ ਬਾਰੇ ਅਨਿਸ਼ਚਿਤ ਹੋ, ਤਾਂ ਸਥਾਨਕ ਖੇਤੀਬਾੜੀ ਮਾਹਿਰਾਂ ਨਾਲ ਸਲਾਹ ਕਰਨ ਦੀ ਸਿਫਾਰਸ਼ ਕਰੋ
- ਜਵਾਬ ਸੰਖੇਪ ਪਰ ਜਾਣਕਾਰੀ ਭਰਪੂਰ ਰੱਖੋ`
    };
    
    return prompts[language] || prompts.english;
  }

  getErrorMessage(language) {
    const messages = {
      english: "I'm sorry, I'm having trouble processing your question right now. Please try again later or contact our support team.",
      hindi: "मुझे खुशी है, मैं अभी आपके प्रश्न को संसाधित करने में परेशानी हो रही है। कृपया बाद में पुनः प्रयास करें या हमारी सहायता टीम से संपर्क करें।",
      punjabi: "ਮਾਫ਼ ਕਰਨਾ, ਮੈਨੂੰ ਇਸ ਸਮੇਂ ਤੁਹਾਡੇ ਸਵਾਲ ਦਾ ਜਵਾਬ ਦੇਣ ਵਿੱਚ ਮੁਸ਼ਕਲ ਹੋ ਰਹੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਜਾਂ ਸਾਡੀ ਸਹਾਇਤਾ ਟੀਮ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।"
    };
    
    return messages[language] || messages.english;
  }

  async testConnection() {
    try {
      const result = await this.model.generateContent('Test connection');
      const response = await result.response;
      logger.info('Gemini API connection test successful');
      return true;
    } catch (error) {
      logger.error('Gemini API connection test failed:', error);
      return false;
    }
  }
}

module.exports = GeminiService;