const logger = require('../utils/logger');

class SessionManager {
  constructor() {
    this.sessions = new Map();
  }

  // Session states
  static STATES = {
    INITIAL: 'initial',
    LANGUAGE_SELECTION: 'language_selection',
    SERVICE_SELECTION: 'service_selection',
    AGRICULTURE_CHAT: 'agriculture_chat',
    DRONE_SERVICE_NAME: 'drone_service_name',
    DRONE_SERVICE_MOBILE: 'drone_service_mobile',
    DRONE_SERVICE_FARM_SIZE: 'drone_service_farm_size',
    DRONE_SERVICE_CROP: 'drone_service_crop',
    DRONE_SERVICE_PHOTO: 'drone_service_photo',
    DRONE_SERVICE_COMPLETE: 'drone_service_complete'
  };

  // Get or create session
  getSession(phoneNumber) {
    if (!this.sessions.has(phoneNumber)) {
      this.sessions.set(phoneNumber, {
        phoneNumber,
        state: SessionManager.STATES.INITIAL,
        language: null,
        service: null,
        droneServiceData: {
          name: null,
          mobile: null,
          farmSize: null,
          crop: null,
          photoPath: null
        },
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString()
      });
      logger.info(`Created new session for ${phoneNumber}`);
    }
    
    const session = this.sessions.get(phoneNumber);
    session.lastActivity = new Date().toISOString();
    return session;
  }

  // Update session state
  updateSessionState(phoneNumber, newState, data = {}) {
    const session = this.getSession(phoneNumber);
    session.state = newState;
    session.lastActivity = new Date().toISOString();
    
    // Update session data
    Object.keys(data).forEach(key => {
      if (key === 'droneServiceData') {
        session.droneServiceData = { ...session.droneServiceData, ...data[key] };
      } else {
        session[key] = data[key];
      }
    });
    
    logger.info(`Updated session ${phoneNumber} to state: ${newState}`);
    return session;
  }

  // Set language
  setLanguage(phoneNumber, language) {
    const session = this.getSession(phoneNumber);
    session.language = language;
    session.lastActivity = new Date().toISOString();
    logger.info(`Set language ${language} for ${phoneNumber}`);
    return session;
  }

  // Set service type
  setService(phoneNumber, service) {
    const session = this.getSession(phoneNumber);
    session.service = service;
    session.lastActivity = new Date().toISOString();
    logger.info(`Set service ${service} for ${phoneNumber}`);
    return session;
  }

  // Update drone service data
  updateDroneServiceData(phoneNumber, field, value) {
    const session = this.getSession(phoneNumber);
    session.droneServiceData[field] = value;
    session.lastActivity = new Date().toISOString();
    logger.info(`Updated drone service ${field} for ${phoneNumber}`);
    return session;
  }

  // Reset session
  resetSession(phoneNumber) {
    if (this.sessions.has(phoneNumber)) {
      this.sessions.delete(phoneNumber);
      logger.info(`Reset session for ${phoneNumber}`);
    }
  }

  // Get all sessions
  getAllSessions() {
    return Array.from(this.sessions.values());
  }

  // Clean up old sessions (older than 24 hours)
  cleanupOldSessions() {
    const now = new Date();
    const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
    
    let cleaned = 0;
    for (const [phoneNumber, session] of this.sessions.entries()) {
      const lastActivity = new Date(session.lastActivity);
      if (lastActivity < cutoff) {
        this.sessions.delete(phoneNumber);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      logger.info(`Cleaned up ${cleaned} old sessions`);
    }
    
    return cleaned;
  }

  // Get session statistics
  getSessionStats() {
    const sessions = this.getAllSessions();
    const stats = {
      total: sessions.length,
      byState: {},
      byLanguage: {},
      byService: {}
    };
    
    sessions.forEach(session => {
      // Count by state
      stats.byState[session.state] = (stats.byState[session.state] || 0) + 1;
      
      // Count by language
      if (session.language) {
        stats.byLanguage[session.language] = (stats.byLanguage[session.language] || 0) + 1;
      }
      
      // Count by service
      if (session.service) {
        stats.byService[session.service] = (stats.byService[session.service] || 0) + 1;
      }
    });
    
    return stats;
  }
}

module.exports = SessionManager;