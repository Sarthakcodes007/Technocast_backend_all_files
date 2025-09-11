const mongoose = require('mongoose');

const userDataSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    index: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'document', 'audio', 'video'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  mediaPath: {
    type: String,
    default: null
  },
  mediaInfo: {
    filename: String,
    mimetype: String,
    size: Number
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  sessionId: {
    type: String,
    required: true
  },
  metadata: {
    messageId: String,
    fromName: String,
    chatId: String,
    isForwarded: Boolean,
    quotedMessage: String
  }
}, {
  timestamps: true,
  collection: 'user_data'
});

// Indexes for better query performance
userDataSchema.index({ phoneNumber: 1, timestamp: -1 });
userDataSchema.index({ sessionId: 1 });
userDataSchema.index({ messageType: 1 });
userDataSchema.index({ timestamp: -1 });

// Virtual for formatted timestamp
userDataSchema.virtual('formattedTimestamp').get(function() {
  return this.timestamp.toLocaleString();
});

// Static method to get user's message history
userDataSchema.statics.getUserHistory = function(phoneNumber, limit = 50) {
  return this.find({ phoneNumber })
    .sort({ timestamp: -1 })
    .limit(limit)
    .exec();
};

// Static method to get messages by type
userDataSchema.statics.getMessagesByType = function(phoneNumber, messageType) {
  return this.find({ phoneNumber, messageType })
    .sort({ timestamp: -1 })
    .exec();
};

// Static method to search messages
userDataSchema.statics.searchMessages = function(phoneNumber, searchTerm) {
  return this.find({
    phoneNumber,
    content: { $regex: searchTerm, $options: 'i' }
  })
  .sort({ timestamp: -1 })
  .exec();
};

module.exports = mongoose.model('UserData', userDataSchema);