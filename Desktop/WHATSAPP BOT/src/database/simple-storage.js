const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');

class SimpleStorage {
  constructor() {
    this.dataDir = path.join(process.cwd(), 'data');
    this.userDataFile = path.join(this.dataDir, 'user-data.json');
    this.sessionsFile = path.join(this.dataDir, 'sessions.json');
    this.ensureDataDirectory();
  }

  // Create user-specific directory
  async ensureUserDirectory(phoneNumber) {
    const sanitizedPhone = phoneNumber.replace(/[^0-9]/g, '');
    const userDir = path.join(this.dataDir, 'users', sanitizedPhone);
    try {
      await fs.access(userDir);
    } catch {
      await fs.mkdir(userDir, { recursive: true });
      logger.info(`Created user directory for ${phoneNumber}`);
    }
    return userDir;
  }

  // Get user-specific file paths
  getUserFilePaths(phoneNumber) {
    const sanitizedPhone = phoneNumber.replace(/[^0-9]/g, '');
    const userDir = path.join(this.dataDir, 'users', sanitizedPhone);
    return {
      userDir,
      dataFile: path.join(userDir, 'messages.json'),
      mediaDir: path.join(userDir, 'media'),
      sessionFile: path.join(userDir, 'session.json')
    };
  }

  async ensureDataDirectory() {
    try {
      await fs.access(this.dataDir);
    } catch {
      await fs.mkdir(this.dataDir, { recursive: true });
      logger.info('Created data directory');
    }
  }

  async readFile(filePath) {
    try {
      const data = await fs.readFile(filePath, 'utf8');
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  async writeFile(filePath, data) {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  }

  // User Data methods
  async saveUserData(userData) {
    const { phoneNumber } = userData;
    
    // Ensure user directory exists
    await this.ensureUserDirectory(phoneNumber);
    const { dataFile } = this.getUserFilePaths(phoneNumber);
    
    // Read existing user data
    const userMessages = await this.readFile(dataFile);
    
    // Add new message
    userData.id = Date.now().toString();
    userData.timestamp = new Date().toISOString();
    userMessages.push(userData);
    
    // Save to user-specific file
    await this.writeFile(dataFile, userMessages);
    
    // Also save to global file for backward compatibility
    const allData = await this.readFile(this.userDataFile);
    allData.push(userData);
    await this.writeFile(this.userDataFile, allData);
    
    return userData;
  }

  async getUserData(phoneNumber) {
    // Try to read from user-specific file first
    const { dataFile } = this.getUserFilePaths(phoneNumber);
    const userData = await this.readFile(dataFile);
    
    if (userData.length > 0) {
      return userData;
    }
    
    // Fallback to global file for backward compatibility
    const allData = await this.readFile(this.userDataFile);
    return allData.filter(item => item.phoneNumber === phoneNumber);
  }

  async getAllUserData() {
    return await this.readFile(this.userDataFile);
  }

  async countUserData() {
    const allData = await this.readFile(this.userDataFile);
    return allData.length;
  }

  // Session methods
  async saveSession(session) {
    const allSessions = await this.readFile(this.sessionsFile);
    const existingIndex = allSessions.findIndex(s => s.phoneNumber === session.phoneNumber);
    
    if (existingIndex >= 0) {
      allSessions[existingIndex] = { ...allSessions[existingIndex], ...session };
    } else {
      session.sessionId = Date.now().toString();
      session.createdAt = new Date().toISOString();
      allSessions.push(session);
    }
    
    await this.writeFile(this.sessionsFile, allSessions);
    return session;
  }

  async getSession(phoneNumber) {
    const allSessions = await this.readFile(this.sessionsFile);
    return allSessions.find(s => s.phoneNumber === phoneNumber);
  }

  async getAllSessions() {
    return await this.readFile(this.sessionsFile);
  }

  async getSessionStats() {
    const allSessions = await this.readFile(this.sessionsFile);
    return {
      totalSessions: allSessions.length,
      activeSessions: allSessions.filter(s => {
        const lastActivity = new Date(s.lastActivity || s.createdAt);
        const now = new Date();
        const hoursDiff = (now - lastActivity) / (1000 * 60 * 60);
        return hoursDiff < 24; // Active in last 24 hours
      }).length
    };
  }

  async deleteSession(phoneNumber) {
    const allSessions = await this.readFile(this.sessionsFile);
    const filteredSessions = allSessions.filter(s => s.phoneNumber !== phoneNumber);
    await this.writeFile(this.sessionsFile, filteredSessions);
  }

  // Health check
  async healthCheck() {
    try {
      await this.ensureDataDirectory();
      return { status: 'healthy', storage: 'file-based' };
    } catch (error) {
      return { status: 'unhealthy', error: error.message };
    }
  }
}

module.exports = new SimpleStorage();