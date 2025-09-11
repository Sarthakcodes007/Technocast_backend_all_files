const express = require('express');
const storage = require('../../database/simple-storage');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const logger = require('../../utils/logger');

const router = express.Router();

// Get system overview
router.get('/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [sessionStats, userDataCount] = await Promise.all([
      storage.getSessionStats(),
      storage.countUserData()
    ]);

    const overview = {
      sessions: sessionStats,
      userData: {
        totalMessages: userDataCount,
        totalUsers: sessionStats.totalSessions
      }
    };

    res.json(overview);
  } catch (error) {
    logger.error('Error getting overview:', error);
    res.status(500).json({ error: 'Failed to get overview data' });
  }
});

// Get system health
router.get('/health', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const storageHealth = await storage.healthCheck();
    const health = {
      status: 'healthy',
      storage: storageHealth,
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date()
    };

    res.json({
      success: true,
      data: health
    });
  } catch (error) {
    logger.error('Error fetching system health:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get basic statistics
router.get('/statistics', async (req, res) => {
  try {
    const stats = {
      messages: {
        total: await UserData.countDocuments(),
        text: await UserData.countDocuments({ messageType: 'text' }),
        media: await UserData.countDocuments({ messageType: 'media' })
      },
      users: {
        total: (await UserData.distinct('phoneNumber')).length
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Clean up old sessions
router.post('/cleanup/sessions', async (req, res) => {
  try {
    const { days = 7 } = req.body;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await UserSession.deleteMany({
      lastActivity: { $lt: cutoffDate },
      isActive: false
    });

    res.json({
      success: true,
      message: `Cleaned up ${result.deletedCount} old sessions`
    });
  } catch (error) {
    logger.error('Error cleaning up sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Reset user session
router.post('/sessions/:phoneNumber/reset', async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    
    await UserSession.findOneAndUpdate(
      { phoneNumber },
      { 
        conversationState: 'INITIAL',
        isActive: false,
        lastActivity: new Date()
      },
      { upsert: true }
    );

    res.json({
      success: true,
      message: `Session reset for ${phoneNumber}`
    });
  } catch (error) {
    logger.error('Error resetting session:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Export user data
router.get('/export/userdata', async (req, res) => {
  try {
    const { startDate, endDate, phoneNumber } = req.query;
    const query = {};

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    if (phoneNumber) {
      query.phoneNumber = phoneNumber;
    }

    const userData = await UserData.find(query).sort({ timestamp: -1 });

    res.json({
      success: true,
      data: userData,
      count: userData.length
    });
  } catch (error) {
    logger.error('Error exporting user data:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;