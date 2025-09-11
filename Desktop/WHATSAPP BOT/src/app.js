const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import custom modules
const storage = require('./database/simple-storage');
const WhatsAppClient = require('./bot/whatsapp-client');
const ConversationHandler = require('./bot/conversation-handler');
const { setupI18n } = require('./utils/i18n-config');
const logger = require('./utils/logger');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');

// Global variables for bot components
let whatsappClient = null;
let conversationHandler = null;
let isShuttingDown = false;

// Setup required directories
function setupDirectories() {
  const directories = [
    UPLOAD_DIR,
    path.join(UPLOAD_DIR, 'photos'),
    path.join(UPLOAD_DIR, 'thumbnails'),
    path.join(UPLOAD_DIR, 'processed'),
    path.join(__dirname, '../logs'),
    path.join(__dirname, '../temp')
  ];

  directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Created directory: ${dir}`);
    }
  });
}

// Security and performance middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(compression());
app.use(morgan('combined'));

// Rate limiting for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: 900 // 15 minutes in seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/public', express.static(path.join(__dirname, '../public')));

// Request logging middleware
app.use((req, res, next) => {
  logger.logRequest(req, res);
  next();
});

// Setup internationalization
setupI18n(app);

// API Routes
app.use('/api/data', require('./api/routes/user-data-routes'));
app.use('/api/sessions', require('./api/routes/session-routes'));
app.use('/api/admin', require('./api/routes/admin-routes'));

// Enhanced health check endpoint
app.get('/health', (req, res) => {
  const healthStatus = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version || '1.0.0',
    services: {
      database: isConnected(),
      whatsapp: whatsappClient ? whatsappClient.isReady() : false,
      bot: !!conversationHandler
    },
    memory: process.memoryUsage(),
    pid: process.pid
  };
  
  const overallHealthy = Object.values(healthStatus.services).every(service => service === true);
  
  res.status(overallHealthy ? 200 : 503).json(healthStatus);
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'WhatsApp Bot API Server',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      api: '/api',
      docs: '/api/docs',
      webhook: '/webhook'
    },
    timestamp: new Date().toISOString()
  });
});

// WhatsApp webhook endpoint
app.post('/webhook', (req, res) => {
  logger.info('Webhook received:', req.body);
  res.status(200).send('OK');
});

// Webhook verification for WhatsApp
app.get('/webhook', (req, res) => {
  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === verifyToken) {
      logger.info('Webhook verified successfully');
      res.status(200).send(challenge);
    } else {
      logger.error('Webhook verification failed');
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Initialize bot components
async function initializeBotComponents() {
  try {
    logger.info('Initializing bot components...');
    
    // Initialize WhatsApp client (will show QR code for scanning)
    logger.info('Initializing WhatsApp client...');
    whatsappClient = new WhatsAppClient();
    
    // Initialize WhatsApp client
    await whatsappClient.initialize();
    
    // Initialize conversation handler with WhatsApp client
    conversationHandler = new ConversationHandler(whatsappClient);
    logger.info('Conversation handler initialized with WhatsApp client');
    
    logger.info('Bot components initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize bot components:', error);
    // Fallback to API-only mode if WhatsApp initialization fails
    logger.info('Falling back to API-only mode...');
    conversationHandler = new ConversationHandler(null);
    logger.info('Conversation handler initialized in API-only mode');
  }
}

// Initialize application
async function startApplication() {
  try {
    logger.info('Starting WhatsApp Bot Application...');
    
    // Setup directories
    setupDirectories();
    
    // Initialize storage
    await storage.ensureDataDirectory();
    logger.info('Simple storage initialized successfully');

    // Initialize bot components
    await initializeBotComponents();
    
    // Start server
    const server = app.listen(PORT, HOST, () => {
      logger.info(`Server started successfully`, {
        host: HOST,
        port: PORT,
        environment: process.env.NODE_ENV,
        pid: process.pid
      });
      
      console.log(`\n🚀 WhatsApp Bot Server is running!`);
      console.log(`📱 Server: http://${HOST}:${PORT}`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV}`);
      console.log(`📊 Health Check: http://${HOST}:${PORT}/health`);
      console.log(`📚 API Docs: http://${HOST}:${PORT}/api/docs`);
      console.log(`\n💬 WhatsApp Bot is ready to receive messages!\n`);
    });
    
    return server;

  } catch (error) {
    logger.error('Failed to start application:', error);
    process.exit(1);
  }
}

// Graceful shutdown function
async function gracefulShutdown(signal) {
  if (isShuttingDown) {
    return;
  }
  
  isShuttingDown = true;
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  try {
    // Cleanup WhatsApp client
    if (whatsappClient) {
      await whatsappClient.destroy();
      logger.info('WhatsApp client destroyed');
    }
    
    // Close database connection
    await closeConnection();
    logger.info('Database connection closed');
    
    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// Start the application
startApplication();

module.exports = app;