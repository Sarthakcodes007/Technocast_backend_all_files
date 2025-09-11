const storage = require('../database/simple-storage');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const SessionManager = require('./session-manager');
const MessageTemplates = require('./message-templates');
const GeminiService = require('../services/gemini-service');

class ConversationHandler {
  constructor(whatsappClient) {
    this.client = whatsappClient;
    this.sessionManager = new SessionManager();
    this.messageTemplates = MessageTemplates;
    
    // Initialize Gemini service
    try {
      this.geminiService = new GeminiService();
    } catch (error) {
      logger.error('Failed to initialize Gemini service:', error);
      this.geminiService = null;
    }
    
    if (this.client) {
      this.setupMessageHandler();
    }
    this.ensureUploadDirectory();
    
    // Start cleanup interval
    this.startCleanupInterval();
  }

  async ensureUploadDirectory() {
    const uploadDir = path.join(process.cwd(), 'uploads');
    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }
  }

  setupMessageHandler() {
    if (this.client && this.client.client) {
      this.client.client.on('user_message', async (messageData) => {
        await this.handleUserMessage(messageData);
      });
    }
  }

  async handleUserMessage(messageData) {
    const { from, body, hasMedia, message } = messageData;
    
    try {
      // Get user session
      const session = this.sessionManager.getSession(from);
      
      // Store message data
      await this.storeUserData(from, body, hasMedia, message, session.phoneNumber);
      
      // Handle media files
      if (hasMedia && message) {
        await this.handleMediaMessage(from, message, session);
        return;
      }
      
      // Handle text messages based on current state
      await this.handleTextMessage(from, body, session);
      
      logger.info(`Processed message from ${from}: ${body ? body.substring(0, 50) : 'media'}`);
    } catch (error) {
      logger.error('Error handling user message:', error);
      await this.sendErrorMessage(from);
    }
  }

  async handleTextMessage(phoneNumber, messageText, session) {
    const text = messageText ? messageText.toLowerCase().trim() : '';
    
    // Handle special commands
    if (this.isSpecialCommand(text)) {
      await this.handleSpecialCommand(phoneNumber, text, session);
      return;
    }
    
    // Handle conversation flow based on current state
    switch (session.state) {
      case SessionManager.STATES.INITIAL:
        await this.handleInitialState(phoneNumber, session);
        break;
        
      case SessionManager.STATES.LANGUAGE_SELECTION:
        await this.handleLanguageSelection(phoneNumber, text, session);
        break;
        
      case SessionManager.STATES.SERVICE_SELECTION:
        await this.handleServiceSelection(phoneNumber, text, session);
        break;
        
      case SessionManager.STATES.AGRICULTURE_CHAT:
        await this.handleAgricultureQuestion(phoneNumber, messageText, session);
        break;
        
      case SessionManager.STATES.DRONE_SERVICE_NAME:
        await this.handleDroneServiceName(phoneNumber, messageText, session);
        break;
        
      case SessionManager.STATES.DRONE_SERVICE_MOBILE:
        await this.handleDroneServiceMobile(phoneNumber, messageText, session);
        break;
        
      case SessionManager.STATES.DRONE_SERVICE_FARM_SIZE:
        await this.handleDroneServiceFarmSize(phoneNumber, messageText, session);
        break;
        
      case SessionManager.STATES.DRONE_SERVICE_CROP:
        await this.handleDroneServiceCrop(phoneNumber, messageText, session);
        break;
        
      default:
        await this.handleInitialState(phoneNumber, session);
        break;
    }
  }

  async createNewSession(phoneNumber) {
    const sessionId = uuidv4();
    const session = {
      phoneNumber,
      sessionId,
      conversationState: 'ACTIVE',
      language: 'en',
      sessionData: {},
      lastActivity: new Date().toISOString()
    };
    await storage.saveSession(session);
    
    // Send welcome message
    await this.client.sendMessage(phoneNumber, 
      "Welcome! I'm here to collect and store your messages and photos. Send me anything and I'll save it to the database. 📱💾");
    
    return session;
  }

  async handleMediaMessage(phoneNumber, message, session) {
    try {
      // Only handle media in drone service photo state
      if (session.state === SessionManager.STATES.DRONE_SERVICE_PHOTO) {
        const media = await message.downloadMedia();
        if (media) {
          const savedPath = await this.saveMediaFile(media, phoneNumber);
          
          // Update session with photo path
          this.sessionManager.updateDroneServiceData(phoneNumber, 'photoPath', savedPath);
          
          // Complete drone service request
          const updatedSession = this.sessionManager.updateSessionState(
            phoneNumber, 
            SessionManager.STATES.DRONE_SERVICE_COMPLETE
          );
          
          // Send completion message
          const completionMessage = this.messageTemplates.getDroneServiceComplete(
            updatedSession.droneServiceData, 
            updatedSession.language
          );
          
          await this.sendMessage(phoneNumber, completionMessage);
          
          // Reset session after completion
          setTimeout(() => {
            this.sessionManager.resetSession(phoneNumber);
          }, 5000);
        }
      } else {
        // Handle media in other states
        const language = session.language || 'english';
        let errorMsg;
        if (language === 'hindi') {
          errorMsg = "कृपया पहले आवश्यक जानकारी प्रदान करें।";
        } else if (language === 'punjabi') {
          errorMsg = "ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਲੋੜੀਂਦੀ ਜਾਣਕਾਰੀ ਪ੍ਰਦਾਨ ਕਰੋ।";
        } else {
          errorMsg = "Please provide the required information first.";
        }
        await this.sendMessage(phoneNumber, errorMsg);
      }
    } catch (error) {
      logger.error('Error handling media message:', error);
      await this.sendErrorMessage(phoneNumber);
    }
  }
  
  async storeUserData(phoneNumber, body, hasMedia, message, sessionId) {
    try {
      let userData = {
        phoneNumber,
        sessionId,
        content: body || '',
        messageType: 'text',
        timestamp: new Date().toISOString(),
        metadata: {
          messageId: message?.id?.id || uuidv4(),
          fromName: message?.notifyName || 'Unknown',
          chatId: message?.from || phoneNumber,
          isForwarded: message?.isForwarded || false,
          quotedMessage: message?.quotedMsg?.body || null
        }
      };

      // Handle media messages
      if (hasMedia && message?.hasMedia) {
        const media = await message.downloadMedia();
        if (media) {
          const mediaPath = await this.saveMediaFile(media, phoneNumber);
          userData.messageType = this.getMediaType(media.mimetype);
          userData.mediaPath = mediaPath;
          userData.mediaInfo = {
            filename: media.filename || `media_${Date.now()}`,
            mimetype: media.mimetype,
            size: media.data ? Buffer.from(media.data, 'base64').length : 0
          };
          userData.content = `Media file: ${userData.mediaInfo.filename}`;
        }
      }

      // Save to database
      await storage.saveUserData(userData);
      
      logger.info(`Stored ${userData.messageType} message from ${phoneNumber}`);
      
    } catch (error) {
      logger.error('Error storing user data:', error);
      throw error;
    }
  }

  // Conversation flow handlers
  async handleInitialState(phoneNumber, session) {
    const welcomeMessage = this.messageTemplates.getWelcomeMessage().english;
    await this.sendMessage(phoneNumber, welcomeMessage);
    this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.LANGUAGE_SELECTION);
  }

  async handleLanguageSelection(phoneNumber, text, session) {
    let language = null;
    
    if (text === '1' || text.includes('english')) {
      language = 'english';
    } else if (text === '2' || text.includes('hindi') || text.includes('हिंदी')) {
      language = 'hindi';
    } else if (text === '3' || text.includes('punjabi') || text.includes('ਪੰਜਾਬੀ')) {
      language = 'punjabi';
    }
    
    if (language) {
      this.sessionManager.setLanguage(phoneNumber, language);
      const confirmationMessage = this.messageTemplates.getLanguageConfirmation(language);
      await this.sendMessage(phoneNumber, confirmationMessage);
      this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.SERVICE_SELECTION);
    } else {
      const errorMessage = this.messageTemplates.getInvalidInput(session.language || 'english');
      await this.sendMessage(phoneNumber, errorMessage);
    }
  }

  async handleServiceSelection(phoneNumber, text, session) {
    let service = null;
    
    if (text === '1') {
      service = 'agriculture';
    } else if (text === '2') {
      service = 'drone';
    }
    
    if (service) {
      this.sessionManager.setService(phoneNumber, service);
      const confirmationMessage = this.messageTemplates.getServiceConfirmation(service, session.language);
      await this.sendMessage(phoneNumber, confirmationMessage);
      
      if (service === 'agriculture') {
        this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.AGRICULTURE_CHAT);
      } else {
        this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.DRONE_SERVICE_NAME);
      }
    } else {
      const errorMessage = this.messageTemplates.getInvalidInput(session.language);
      await this.sendMessage(phoneNumber, errorMessage);
    }
  }

  async handleAgricultureQuestion(phoneNumber, question, session) {
    if (!question || question.trim().length === 0) {
      const language = session.language || 'english';
      let errorMsg;
      if (language === 'hindi') {
        errorMsg = "कृपया अपना कृषि प्रश्न टाइप करें।";
      } else if (language === 'punjabi') {
        errorMsg = "ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਖੇਤੀਬਾੜੀ ਸਵਾਲ ਟਾਈਪ ਕਰੋ।";
      } else {
        errorMsg = "Please type your agriculture question.";
      }
      await this.sendMessage(phoneNumber, errorMsg);
      return;
    }
    
    if (!this.geminiService) {
      const language = session.language || 'english';
      let errorMsg;
      if (language === 'hindi') {
        errorMsg = "क्षमा करें, AI सेवा उपलब्ध नहीं है।";
      } else if (language === 'punjabi') {
        errorMsg = "ਮਾਫ਼ ਕਰਨਾ, AI ਸੇਵਾ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।";
      } else {
        errorMsg = "Sorry, AI service is not available.";
      }
      await this.sendMessage(phoneNumber, errorMsg);
      return;
    }
    
    try {
      const response = await this.geminiService.generateAgricultureResponse(question, session.language);
      await this.sendMessage(phoneNumber, response);
    } catch (error) {
      logger.error('Error generating agriculture response:', error);
      const errorMsg = this.messageTemplates.getErrorMessage(session.language);
      await this.sendMessage(phoneNumber, errorMsg);
    }
  }

  async handleDroneServiceName(phoneNumber, name, session) {
    this.sessionManager.updateDroneServiceData(phoneNumber, 'name', name.trim());
    const promptMessage = this.messageTemplates.getDroneServicePrompts('mobile', session.language);
    await this.sendMessage(phoneNumber, promptMessage);
    this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.DRONE_SERVICE_MOBILE);
  }

  async handleDroneServiceMobile(phoneNumber, mobile, session) {
    this.sessionManager.updateDroneServiceData(phoneNumber, 'mobile', mobile.trim());
    const promptMessage = this.messageTemplates.getDroneServicePrompts('farmSize', session.language);
    await this.sendMessage(phoneNumber, promptMessage);
    this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.DRONE_SERVICE_FARM_SIZE);
  }

  async handleDroneServiceFarmSize(phoneNumber, farmSize, session) {
    this.sessionManager.updateDroneServiceData(phoneNumber, 'farmSize', farmSize.trim());
    const promptMessage = this.messageTemplates.getDroneServicePrompts('crop', session.language);
    await this.sendMessage(phoneNumber, promptMessage);
    this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.DRONE_SERVICE_CROP);
  }

  async handleDroneServiceCrop(phoneNumber, crop, session) {
    this.sessionManager.updateDroneServiceData(phoneNumber, 'crop', crop.trim());
    const promptMessage = this.messageTemplates.getDroneServicePrompts('photo', session.language);
    await this.sendMessage(phoneNumber, promptMessage);
    this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.DRONE_SERVICE_PHOTO);
  }

  // Special command handlers
  isSpecialCommand(text) {
    const commands = ['help', 'restart', 'start', 'menu', 'language', 'hi', 'hello', 'हैलो', 'नमस्ते'];
    return commands.includes(text);
  }

  async handleSpecialCommand(phoneNumber, command, session) {
    switch (command) {
      case 'help':
        const helpMessage = this.messageTemplates.getHelpMessage(session.language || 'english');
        await this.sendMessage(phoneNumber, helpMessage);
        break;
        
      case 'restart':
      case 'start':
      case 'hi':
      case 'hello':
      case 'हैलो':
      case 'नमस्ते':
        this.sessionManager.resetSession(phoneNumber);
        await this.handleInitialState(phoneNumber, this.sessionManager.getSession(phoneNumber));
        break;
        
      case 'menu':
        if (session.language) {
          const menuMessage = this.messageTemplates.getLanguageConfirmation(session.language);
          await this.sendMessage(phoneNumber, menuMessage);
          this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.SERVICE_SELECTION);
        } else {
          await this.handleInitialState(phoneNumber, session);
        }
        break;
        
      case 'language':
        const welcomeMessage = this.messageTemplates.getWelcomeMessage().english;
        await this.sendMessage(phoneNumber, welcomeMessage);
        this.sessionManager.updateSessionState(phoneNumber, SessionManager.STATES.LANGUAGE_SELECTION);
        break;
    }
  }

  async saveMediaFile(media, phoneNumber) {
    try {
      // Get user-specific media directory
      const { mediaDir } = storage.getUserFilePaths(phoneNumber);
      
      // Ensure user media directory exists
      try {
        await fs.access(mediaDir);
      } catch {
        await fs.mkdir(mediaDir, { recursive: true });
        logger.info(`Created media directory for ${phoneNumber}`);
      }
      
      const timestamp = Date.now();
      const extension = this.getFileExtension(media.mimetype);
      const filename = `${timestamp}${extension}`;
      const filepath = path.join(mediaDir, filename);
      
      await fs.writeFile(filepath, media.data, 'base64');
      
      // Also save to global uploads for backward compatibility
      const globalFilename = `${phoneNumber}_${timestamp}${extension}`;
      const globalFilepath = path.join(process.cwd(), 'uploads', globalFilename);
      await fs.writeFile(globalFilepath, media.data, 'base64');
      
      return filepath;
    } catch (error) {
      logger.error('Error saving media file:', error);
      throw error;
    }
  }

  getMediaType(mimetype) {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('video/')) return 'video';
    if (mimetype.startsWith('audio/')) return 'audio';
    return 'document';
  }

  getFileExtension(mimetype) {
    const extensions = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'video/mp4': '.mp4',
      'video/avi': '.avi',
      'audio/mpeg': '.mp3',
      'audio/wav': '.wav',
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx'
    };
    return extensions[mimetype] || '.bin';
  }

  async sendMessage(phoneNumber, message) {
    try {
      if (this.client && this.client.sendMessage) {
        await this.client.sendMessage(phoneNumber, message);
        logger.info(`Sent message to ${phoneNumber}: ${message.substring(0, 50)}...`);
      }
    } catch (error) {
      logger.error('Error sending message:', error);
      throw error;
    }
  }

  startCleanupInterval() {
    // Clean up old sessions every hour
    setInterval(() => {
      this.sessionManager.cleanupOldSessions();
    }, 60 * 60 * 1000);
  }

  // Utility methods
  async getUserHistory(phoneNumber, limit = 10) {
    try {
      const messages = await storage.getMessagesByPhone(phoneNumber, limit);
      return messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (error) {
      logger.error('Error getting user history:', error);
      return [];
    }
  }

  async getUserMessageCount(phoneNumber) {
    try {
      const count = await storage.getMessageCount(phoneNumber);
      return count;
    } catch (error) {
      logger.error('Error getting message count:', error);
      return 0;
    }
  }

  getSessionStats() {
    return this.sessionManager.getSessionStats();
  }

  async sendErrorMessage(phoneNumber) {
    try {
      if (!this.client) {
        logger.info('WhatsApp client not available - error message skipped');
        return;
      }
      
      const errorMessages = [
        "❌ Sorry, something went wrong. Please try again.",
        "🔧 Technical issue occurred. Your message wasn't saved.",
        "⚠️ Error processing your request. Please resend.",
        "💥 Oops! Something failed. Try sending again."
      ];
      const message = errorMessages[Math.floor(Math.random() * errorMessages.length)];
      await this.client.sendMessage(phoneNumber, message);
    } catch (error) {
      logger.error('Error sending error message:', error);
    }
  }
}

module.exports = ConversationHandler;