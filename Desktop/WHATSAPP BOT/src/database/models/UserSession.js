const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    match: /^[\+]?[1-9][\d]{0,15}$/
  },
  conversationState: {
    type: String,
    required: true,
    enum: [
      'INITIAL',
      'LANGUAGE_SELECTION',
      'SERVICE_SELECTION',
      'DRONE_CITY',
      'DRONE_AREA',
      'DRONE_CROP_TYPE',
      'DRONE_DAYS_SOWN',
      'DRONE_PHOTO',
      'INFECTION_CROP_NAME',
      'INFECTION_PHOTO'
    ],
    default: 'INITIAL'
  },
  language: {
    type: String,
    required: true,
    enum: ['en', 'hi'],
    default: 'en'
  },
  sessionData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    deviceInfo: String
  }
}, {
  timestamps: true,
  collection: 'user_sessions'
});

// Indexes
userSessionSchema.index({ phoneNumber: 1 }, { unique: true });
userSessionSchema.index({ lastActivity: 1 });
userSessionSchema.index({ conversationState: 1 });
userSessionSchema.index({ isActive: 1 });

// Virtual for session duration
userSessionSchema.virtual('sessionDuration').get(function() {
  return Date.now() - this.lastActivity.getTime();
});

// Methods
userSessionSchema.methods.updateActivity = function() {
  this.lastActivity = new Date();
  return this.save();
};

userSessionSchema.methods.resetSession = function() {
  this.conversationState = 'INITIAL';
  this.sessionData = {};
  this.lastActivity = new Date();
  return this.save();
};

userSessionSchema.methods.setLanguage = function(language) {
  if (['en', 'hi'].includes(language)) {
    this.language = language;
    return this.save();
  }
  throw new Error('Invalid language code');
};

userSessionSchema.methods.updateSessionData = function(key, value) {
  if (!this.sessionData) {
    this.sessionData = {};
  }
  this.sessionData[key] = value;
  this.markModified('sessionData');
  return this.save();
};

// Static methods
userSessionSchema.statics.findByPhoneNumber = function(phoneNumber) {
  return this.findOne({ phoneNumber });
};

userSessionSchema.statics.getActiveSessionsCount = function() {
  return this.countDocuments({ isActive: true });
};

userSessionSchema.statics.cleanupInactiveSessions = function(hoursInactive = 24) {
  const cutoffTime = new Date(Date.now() - (hoursInactive * 60 * 60 * 1000));
  return this.updateMany(
    { lastActivity: { $lt: cutoffTime }, isActive: true },
    { $set: { isActive: false } }
  );
};

userSessionSchema.statics.getSessionsByState = function(state) {
  return this.find({ conversationState: state, isActive: true });
};

userSessionSchema.statics.getLanguageStats = function() {
  return this.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$language', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
};

// Pre-save middleware
userSessionSchema.pre('save', function(next) {
  this.lastActivity = new Date();
  next();
});

// Pre-update middleware
userSessionSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ lastActivity: new Date() });
  next();
});

const UserSession = mongoose.model('UserSession', userSessionSchema);

module.exports = UserSession;