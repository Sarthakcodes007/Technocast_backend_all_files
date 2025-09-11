const express = require('express');
const UserSession = require('../../database/models/UserSession');
const { validateSessionUpdate } = require('../middleware/validation');
const logger = require('../../utils/logger');
const { t } = require('../../utils/i18n-config');

const router = express.Router();

// Get all sessions
router.get('/sessions', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      phoneNumber,
      state,
      language,
      active,
      sortBy = 'lastActivity',
      sortOrder = 'desc'
    } = req.query;

    const filter = {};
    if (phoneNumber) filter.phoneNumber = phoneNumber;
    if (state) filter.conversationState = state;
    if (language) filter.language = language;
    if (active !== undefined) filter.isActive = active === 'true';

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
    };

    const sessions = await UserSession.find(filter)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .exec();

    const total = await UserSession.countDocuments(filter);

    res.json({
      success: true,
      data: sessions,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching sessions:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Get session by phone number
router.get('/sessions/:phoneNumber', async (req, res) => {
  try {
    const session = await UserSession.findByPhoneNumber(req.params.phoneNumber);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    logger.error('Error fetching session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Create or update session
router.post('/sessions', async (req, res) => {
  try {
    const { phoneNumber, conversationState, language, sessionData } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    let session = await UserSession.findByPhoneNumber(phoneNumber);
    
    if (session) {
      // Update existing session
      if (conversationState) session.conversationState = conversationState;
      if (language) session.language = language;
      if (sessionData) {
        session.sessionData = { ...session.sessionData, ...sessionData };
      }
      session.lastActivity = new Date();
      session.isActive = true;
      
      await session.save();
      
      logger.info('Session updated:', { phoneNumber });
    } else {
      // Create new session
      session = new UserSession({
        phoneNumber,
        conversationState: conversationState || 'greeting',
        language: language || 'en',
        sessionData: sessionData || {},
        isActive: true
      });
      
      await session.save();
      
      logger.info('Session created:', { phoneNumber });
    }

    res.json({
      success: true,
      message: session.isNew ? 'Session created' : 'Session updated',
      data: session
    });
  } catch (error) {
    logger.error('Error creating/updating session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Update session
router.put('/sessions/:phoneNumber', validateSessionUpdate, async (req, res) => {
  try {
    const session = await UserSession.findByPhoneNumber(req.params.phoneNumber);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    const { conversationState, language, sessionData, isActive } = req.body;
    
    if (conversationState) session.conversationState = conversationState;
    if (language) session.language = language;
    if (sessionData) {
      session.sessionData = { ...session.sessionData, ...sessionData };
    }
    if (isActive !== undefined) session.isActive = isActive;
    
    session.lastActivity = new Date();
    await session.save();

    logger.info('Session updated:', { phoneNumber: req.params.phoneNumber });
    
    res.json({
      success: true,
      message: 'Session updated successfully',
      data: session
    });
  } catch (error) {
    logger.error('Error updating session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Update session state
router.patch('/sessions/:phoneNumber/state', async (req, res) => {
  try {
    const { state, data } = req.body;
    
    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State is required'
      });
    }

    const session = await UserSession.findByPhoneNumber(req.params.phoneNumber);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    await session.updateState(state, data);

    logger.info('Session state updated:', { 
      phoneNumber: req.params.phoneNumber, 
      newState: state 
    });
    
    res.json({
      success: true,
      message: 'Session state updated successfully',
      data: session
    });
  } catch (error) {
    logger.error('Error updating session state:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Reset session
router.post('/sessions/:phoneNumber/reset', async (req, res) => {
  try {
    const session = await UserSession.findByPhoneNumber(req.params.phoneNumber);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    await session.reset();

    logger.info('Session reset:', { phoneNumber: req.params.phoneNumber });
    
    res.json({
      success: true,
      message: 'Session reset successfully',
      data: session
    });
  } catch (error) {
    logger.error('Error resetting session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Deactivate session
router.post('/sessions/:phoneNumber/deactivate', async (req, res) => {
  try {
    const session = await UserSession.findByPhoneNumber(req.params.phoneNumber);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    session.isActive = false;
    session.lastActivity = new Date();
    await session.save();

    logger.info('Session deactivated:', { phoneNumber: req.params.phoneNumber });
    
    res.json({
      success: true,
      message: 'Session deactivated successfully',
      data: session
    });
  } catch (error) {
    logger.error('Error deactivating session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Delete session
router.delete('/sessions/:phoneNumber', async (req, res) => {
  try {
    const session = await UserSession.findOneAndDelete({ 
      phoneNumber: req.params.phoneNumber 
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: t('session.not_found', req.getLocale())
      });
    }

    logger.info('Session deleted:', { phoneNumber: req.params.phoneNumber });
    
    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting session:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Get active sessions
router.get('/sessions/status/active', async (req, res) => {
  try {
    const sessions = await UserSession.getActiveSessions();
    
    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    logger.error('Error fetching active sessions:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Get expired sessions
router.get('/sessions/status/expired', async (req, res) => {
  try {
    const sessions = await UserSession.getExpiredSessions();
    
    res.json({
      success: true,
      data: sessions
    });
  } catch (error) {
    logger.error('Error fetching expired sessions:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Cleanup expired sessions
router.post('/sessions/cleanup', async (req, res) => {
  try {
    const result = await UserSession.cleanupExpiredSessions();
    
    logger.info('Expired sessions cleaned up:', { deletedCount: result.deletedCount });
    
    res.json({
      success: true,
      message: `Cleaned up ${result.deletedCount} expired sessions`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Error cleaning up sessions:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

// Get session statistics
router.get('/sessions/statistics', async (req, res) => {
  try {
    const stats = await UserSession.getSessionStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching session statistics:', error);
    res.status(500).json({
      success: false,
      message: t('api.internal_error', req.getLocale())
    });
  }
});

module.exports = router;