const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

class WhatsAppClient {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.sessionPath = process.env.WHATSAPP_SESSION_PATH || './whatsapp-session';
    this.initializeClient();
  }

  initializeClient() {
    this.client = new Client({
      authStrategy: new LocalAuth({
        clientId: 'agricultural-bot',
        dataPath: this.sessionPath
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      }
    });

    this.setupEventHandlers();
  }

  setupEventHandlers() {
    // QR Code generation for initial setup
    this.client.on('qr', (qr) => {
      logger.info('QR Code received, scan with WhatsApp:');
      qrcode.generate(qr, { small: true });
    });

    // Client ready
    this.client.on('ready', () => {
      logger.info('WhatsApp client is ready!');
      this.isReady = true;
    });

    // Authentication success
    this.client.on('authenticated', () => {
      logger.info('WhatsApp client authenticated successfully');
    });

    // Authentication failure
    this.client.on('auth_failure', (msg) => {
      logger.error('WhatsApp authentication failed:', msg);
    });

    // Client disconnected
    this.client.on('disconnected', (reason) => {
      logger.warn('WhatsApp client disconnected:', reason);
      this.isReady = false;
    });

    // Message received
    this.client.on('message', async (message) => {
      try {
        await this.handleIncomingMessage(message);
      } catch (error) {
        logger.error('Error handling incoming message:', error);
      }
    });

    // Error handling
    this.client.on('error', (error) => {
      logger.error('WhatsApp client error:', error);
    });
  }

  async initialize() {
    try {
      await this.client.initialize();
      logger.info('WhatsApp client initialization started');
    } catch (error) {
      logger.error('Failed to initialize WhatsApp client:', error);
      throw error;
    }
  }

  async handleIncomingMessage(message) {
    // Skip messages from groups and status updates
    if (message.from.includes('@g.us') || message.from.includes('status@broadcast')) {
      return;
    }

    // Skip messages sent by the bot itself
    if (message.fromMe) {
      return;
    }

    logger.info(`Message received from ${message.from}: ${message.body}`);
    
    // Emit event for conversation handler
    this.client.emit('user_message', {
      from: message.from,
      body: message.body,
      hasMedia: message.hasMedia,
      message: message
    });
  }

  async sendMessage(chatId, text) {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      await this.client.sendMessage(chatId, text);
      logger.info(`Message sent to ${chatId}: ${text}`);
      return true;
    } catch (error) {
      logger.error(`Failed to send message to ${chatId}:`, error);
      return false;
    }
  }

  async sendMediaMessage(chatId, mediaPath, caption = '') {
    try {
      if (!this.isReady) {
        throw new Error('WhatsApp client is not ready');
      }

      if (!fs.existsSync(mediaPath)) {
        throw new Error(`Media file not found: ${mediaPath}`);
      }

      const media = MessageMedia.fromFilePath(mediaPath);
      await this.client.sendMessage(chatId, media, { caption });
      logger.info(`Media message sent to ${chatId}`);
      return true;
    } catch (error) {
      logger.error(`Failed to send media message to ${chatId}:`, error);
      return false;
    }
  }

  async downloadMedia(message, downloadPath) {
    try {
      if (!message.hasMedia) {
        throw new Error('Message does not contain media');
      }

      const media = await message.downloadMedia();
      if (!media) {
        throw new Error('Failed to download media');
      }

      // Ensure download directory exists
      const dir = path.dirname(downloadPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Write media to file
      const buffer = Buffer.from(media.data, 'base64');
      fs.writeFileSync(downloadPath, buffer);
      
      logger.info(`Media downloaded to: ${downloadPath}`);
      return {
        success: true,
        filePath: downloadPath,
        mimeType: media.mimetype,
        filename: media.filename
      };
    } catch (error) {
      logger.error('Failed to download media:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getContactInfo(chatId) {
    try {
      const contact = await this.client.getContactById(chatId);
      return {
        id: contact.id._serialized,
        name: contact.name || contact.pushname || 'Unknown',
        number: contact.number,
        isBlocked: contact.isBlocked,
        isGroup: contact.isGroup
      };
    } catch (error) {
      logger.error(`Failed to get contact info for ${chatId}:`, error);
      return null;
    }
  }

  async isValidWhatsAppNumber(number) {
    try {
      const numberId = await this.client.getNumberId(number);
      return numberId !== null;
    } catch (error) {
      logger.error(`Failed to validate WhatsApp number ${number}:`, error);
      return false;
    }
  }

  getClientInfo() {
    return {
      isReady: this.isReady,
      clientId: this.client?.info?.wid?._serialized || null,
      clientName: this.client?.info?.pushname || null
    };
  }

  async destroy() {
    try {
      if (this.client) {
        await this.client.destroy();
        logger.info('WhatsApp client destroyed successfully');
      }
    } catch (error) {
      logger.error('Error destroying WhatsApp client:', error);
    }
  }
}

module.exports = WhatsAppClient;