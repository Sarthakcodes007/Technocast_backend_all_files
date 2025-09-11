const express = require('express');
const storage = require('../../database/simple-storage');
const { authenticateToken } = require('../middleware/auth');
const { validatePagination, validatePhoneNumber } = require('../middleware/validation');
const logger = require('../../utils/logger');
const path = require('path');
const fs = require('fs').promises;

const router = express.Router();

// Get all user data with pagination
router.get('/', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 50, messageType, phoneNumber, startDate, endDate } = req.query;
    const skip = (page - 1) * limit;
    
    let allData = await storage.getAllUserData();
    
    // Apply filters
    if (messageType) {
      allData = allData.filter(item => item.messageType === messageType);
    }
    if (phoneNumber) {
      allData = allData.filter(item => item.phoneNumber === phoneNumber);
    }
    if (startDate || endDate) {
      allData = allData.filter(item => {
        const itemDate = new Date(item.timestamp);
        if (startDate && itemDate < new Date(startDate)) return false;
        if (endDate && itemDate > new Date(endDate)) return false;
        return true;
      });
    }
    
    // Sort by timestamp descending
    allData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    const total = allData.length;
    const data = allData.slice(skip, skip + parseInt(limit));
    
    res.json({
      success: true,
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Error fetching user data:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get user data by phone number
router.get('/user/:phoneNumber', authenticateToken, validatePhoneNumber, async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const { limit = 50, messageType } = req.query;
    
    const filter = { phoneNumber };
    if (messageType) filter.messageType = messageType;
    
    const data = await UserData.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .lean();
    
    const total = await UserData.countDocuments({ phoneNumber });
    
    res.json({
      success: true,
      data,
      total,
      phoneNumber
    });
  } catch (error) {
    logger.error('Error fetching user data by phone:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Search messages
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q: searchTerm, phoneNumber, limit = 50 } = req.query;
    
    if (!searchTerm) {
      return res.status(400).json({ success: false, message: 'Search term is required' });
    }
    
    const filter = {
      content: { $regex: searchTerm, $options: 'i' }
    };
    
    if (phoneNumber) filter.phoneNumber = phoneNumber;
    
    const data = await UserData.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .lean();
    
    res.json({
      success: true,
      data,
      searchTerm,
      count: data.length
    });
  } catch (error) {
    logger.error('Error searching messages:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get media files
router.get('/media/:filename', authenticateToken, async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(process.cwd(), 'uploads', filename);
    
    // Check if file exists
    await fs.access(filePath);
    
    // Get file stats
    const stats = await fs.stat(filePath);
    
    // Set appropriate headers
    res.setHeader('Content-Length', stats.size);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Stream the file
    const fileStream = require('fs').createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      res.status(404).json({ success: false, message: 'File not found' });
    } else {
      logger.error('Error serving media file:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
});

// Get statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { phoneNumber } = req.query;
    
    const matchStage = phoneNumber ? { phoneNumber } : {};
    
    const stats = await UserData.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: 1 },
          messageTypes: {
            $push: '$messageType'
          },
          uniqueUsers: { $addToSet: '$phoneNumber' },
          firstMessage: { $min: '$timestamp' },
          lastMessage: { $max: '$timestamp' }
        }
      },
      {
        $project: {
          _id: 0,
          totalMessages: 1,
          uniqueUsers: { $size: '$uniqueUsers' },
          messageTypes: {
            text: {
              $size: {
                $filter: {
                  input: '$messageTypes',
                  cond: { $eq: ['$$this', 'text'] }
                }
              }
            },
            image: {
              $size: {
                $filter: {
                  input: '$messageTypes',
                  cond: { $eq: ['$$this', 'image'] }
                }
              }
            },
            video: {
              $size: {
                $filter: {
                  input: '$messageTypes',
                  cond: { $eq: ['$$this', 'video'] }
                }
              }
            },
            audio: {
              $size: {
                $filter: {
                  input: '$messageTypes',
                  cond: { $eq: ['$$this', 'audio'] }
                }
              }
            },
            document: {
              $size: {
                $filter: {
                  input: '$messageTypes',
                  cond: { $eq: ['$$this', 'document'] }
                }
              }
            }
          },
          firstMessage: 1,
          lastMessage: 1
        }
      }
    ]);
    
    res.json({
      success: true,
      stats: stats[0] || {
        totalMessages: 0,
        uniqueUsers: 0,
        messageTypes: { text: 0, image: 0, video: 0, audio: 0, document: 0 },
        firstMessage: null,
        lastMessage: null
      }
    });
  } catch (error) {
    logger.error('Error fetching statistics:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Export user data
router.get('/export/:phoneNumber', authenticateToken, validatePhoneNumber, async (req, res) => {
  try {
    const { phoneNumber } = req.params;
    const { format = 'json' } = req.query;
    
    const data = await UserData.find({ phoneNumber })
      .sort({ timestamp: 1 })
      .lean();
    
    if (format === 'csv') {
      // Convert to CSV
      const csv = data.map(item => {
        return [
          item.phoneNumber,
          item.messageType,
          item.content.replace(/"/g, '""'),
          item.timestamp.toISOString(),
          item.mediaPath || '',
          item.metadata?.fromName || ''
        ].map(field => `"${field}"`).join(',');
      });
      
      const csvContent = [
        'Phone Number,Message Type,Content,Timestamp,Media Path,From Name',
        ...csv
      ].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${phoneNumber}_data.csv"`);
      res.send(csvContent);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${phoneNumber}_data.json"`);
      res.json({
        phoneNumber,
        exportDate: new Date().toISOString(),
        totalMessages: data.length,
        data
      });
    }
  } catch (error) {
    logger.error('Error exporting user data:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;