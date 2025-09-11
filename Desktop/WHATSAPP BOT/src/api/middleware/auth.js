const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const logger = require('../../utils/logger');

// JWT Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      logger.warn('Invalid token attempt:', {
        token: token.substring(0, 20) + '...',
        error: err.message,
        ip: req.ip
      });
      
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    req.user = user;
    next();
  });
};

// Optional authentication - doesn't fail if no token
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (!err) {
      req.user = user;
    }
    next();
  });
};

// Admin role requirement
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.role !== 'admin') {
    logger.warn('Unauthorized admin access attempt:', {
      userId: req.user.id,
      role: req.user.role,
      ip: req.ip,
      path: req.path
    });
    
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }

  next();
};

// Operator role requirement
const requireOperator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (!['admin', 'operator'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Operator access required'
    });
  }

  next();
};

// API Key authentication (for external services)
const authenticateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      success: false,
      message: 'API key required'
    });
  }

  // In production, you'd validate against a database
  const validApiKeys = (process.env.API_KEYS || '').split(',').filter(key => key.length > 0);
  
  if (!validApiKeys.includes(apiKey)) {
    logger.warn('Invalid API key attempt:', {
      apiKey: apiKey.substring(0, 8) + '...',
      ip: req.ip
    });
    
    return res.status(403).json({
      success: false,
      message: 'Invalid API key'
    });
  }

  // Set a basic user object for API key authentication
  req.user = {
    id: 'api-user',
    type: 'api',
    apiKey: apiKey.substring(0, 8) + '...'
  };

  next();
};

// Rate limiting configurations
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message: message || 'Too many requests, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded:', {
        ip: req.ip,
        path: req.path,
        userAgent: req.get('User-Agent')
      });
      
      res.status(429).json({
        success: false,
        message: message || 'Too many requests, please try again later',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Different rate limits for different endpoints
const rateLimits = {
  // General API rate limit
  general: createRateLimit(
    15 * 60 * 1000, // 15 minutes
    100, // limit each IP to 100 requests per windowMs
    'Too many API requests'
  ),
  
  // Strict rate limit for authentication endpoints
  auth: createRateLimit(
    15 * 60 * 1000, // 15 minutes
    5, // limit each IP to 5 requests per windowMs
    'Too many authentication attempts'
  ),
  
  // File upload rate limit
  upload: createRateLimit(
    60 * 1000, // 1 minute
    10, // limit each IP to 10 uploads per minute
    'Too many file uploads'
  ),
  
  // WhatsApp webhook rate limit
  webhook: createRateLimit(
    60 * 1000, // 1 minute
    50, // limit each IP to 50 webhook calls per minute
    'Too many webhook requests'
  ),
  
  // Admin operations rate limit
  admin: createRateLimit(
    60 * 1000, // 1 minute
    20, // limit each IP to 20 admin operations per minute
    'Too many admin operations'
  )
};

// IP whitelist middleware
const ipWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    if (allowedIPs.length === 0) {
      return next();
    }
    
    const clientIP = req.ip || req.connection.remoteAddress;
    
    if (!allowedIPs.includes(clientIP)) {
      logger.warn('IP not whitelisted:', {
        ip: clientIP,
        path: req.path,
        userAgent: req.get('User-Agent')
      });
      
      return res.status(403).json({
        success: false,
        message: 'Access denied from this IP address'
      });
    }
    
    next();
  };
};

// Request logging middleware
const logRequest = (req, res, next) => {
  const start = Date.now();
  
  // Log request
  logger.info('API Request:', {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    timestamp: new Date().toISOString()
  });
  
  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info('API Response:', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userId: req.user?.id
    });
  });
  
  next();
};

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
    
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      logger.warn('CORS blocked:', { origin, ip: origin });
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
};

// Security headers middleware
const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  next();
};

// Generate JWT token
const generateToken = (payload, expiresIn = '24h') => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn,
    issuer: 'whatsapp-bot-api',
    audience: 'whatsapp-bot-client'
  });
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
  } catch (error) {
    return null;
  }
};

// Phone number ownership verification
const verifyPhoneOwnership = (req, res, next) => {
  const { phoneNumber } = req.params;
  
  // If user is admin, allow access to any phone number
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  
  // If user is authenticated and owns the phone number
  if (req.user && req.user.phoneNumber === phoneNumber) {
    return next();
  }
  
  // For API key authentication, allow access (external services)
  if (req.user && req.user.type === 'api') {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: 'Access denied: You can only access your own data'
  });
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireAdmin,
  requireOperator,
  authenticateApiKey,
  rateLimits,
  ipWhitelist,
  logRequest,
  corsOptions,
  securityHeaders,
  generateToken,
  verifyToken,
  verifyPhoneOwnership
};