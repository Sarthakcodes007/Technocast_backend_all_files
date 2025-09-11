const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logLevel = process.env.LOG_LEVEL || 'info';
    this.logFile = process.env.LOG_FILE || path.join(__dirname, '../../logs/app.log');
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
    
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  shouldLog(level) {
    return this.levels[level] <= this.levels[this.logLevel];
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const pid = process.pid;
    
    let logEntry = {
      timestamp,
      level: level.toUpperCase(),
      pid,
      message
    };

    if (Object.keys(meta).length > 0) {
      logEntry.meta = meta;
    }

    return JSON.stringify(logEntry);
  }

  writeToFile(formattedMessage) {
    try {
      fs.appendFileSync(this.logFile, formattedMessage + '\n');
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  writeToConsole(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const colorCodes = {
      error: '\x1b[31m', // Red
      warn: '\x1b[33m',  // Yellow
      info: '\x1b[36m',  // Cyan
      debug: '\x1b[90m'  // Gray
    };
    const resetColor = '\x1b[0m';
    
    const color = colorCodes[level] || '';
    const levelStr = level.toUpperCase().padEnd(5);
    
    let consoleMessage = `${color}[${timestamp}] ${levelStr}${resetColor} ${message}`;
    
    if (Object.keys(meta).length > 0) {
      consoleMessage += '\n' + JSON.stringify(meta, null, 2);
    }
    
    console.log(consoleMessage);
  }

  log(level, message, meta = {}) {
    if (!this.shouldLog(level)) {
      return;
    }

    // Convert message to string if it's an object
    if (typeof message === 'object') {
      message = JSON.stringify(message, null, 2);
    }

    // Write to console
    this.writeToConsole(level, message, meta);
    
    // Write to file
    const formattedMessage = this.formatMessage(level, message, meta);
    this.writeToFile(formattedMessage);
  }

  error(message, meta = {}) {
    this.log('error', message, meta);
  }

  warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  info(message, meta = {}) {
    this.log('info', message, meta);
  }

  debug(message, meta = {}) {
    this.log('debug', message, meta);
  }

  // Utility methods for common logging scenarios
  logRequest(req, res, next) {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const logData = {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      };
      
      if (res.statusCode >= 400) {
        this.warn('HTTP Request', logData);
      } else {
        this.info('HTTP Request', logData);
      }
    });
    
    if (next) next();
  }

  logError(error, context = {}) {
    this.error(error.message, {
      stack: error.stack,
      name: error.name,
      ...context
    });
  }

  logPerformance(operation, duration, meta = {}) {
    this.info(`Performance: ${operation}`, {
      duration: `${duration}ms`,
      ...meta
    });
  }

  logWhatsAppEvent(event, data = {}) {
    this.info(`WhatsApp Event: ${event}`, data);
  }

  logDatabaseOperation(operation, collection, meta = {}) {
    this.debug(`Database: ${operation}`, {
      collection,
      ...meta
    });
  }

  // Log rotation (simple implementation)
  rotateLog() {
    try {
      const stats = fs.statSync(this.logFile);
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (stats.size > maxSize) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const rotatedFile = this.logFile.replace('.log', `-${timestamp}.log`);
        
        fs.renameSync(this.logFile, rotatedFile);
        this.info('Log file rotated', { rotatedTo: rotatedFile });
      }
    } catch (error) {
      console.error('Failed to rotate log file:', error);
    }
  }

  // Get recent logs
  getRecentLogs(lines = 100) {
    try {
      if (!fs.existsSync(this.logFile)) {
        return [];
      }
      
      const content = fs.readFileSync(this.logFile, 'utf8');
      const logLines = content.trim().split('\n');
      
      return logLines
        .slice(-lines)
        .map(line => {
          try {
            return JSON.parse(line);
          } catch {
            return { message: line, level: 'UNKNOWN' };
          }
        });
    } catch (error) {
      this.error('Failed to read recent logs', { error: error.message });
      return [];
    }
  }

  // Clear logs
  clearLogs() {
    try {
      fs.writeFileSync(this.logFile, '');
      this.info('Log file cleared');
    } catch (error) {
      this.error('Failed to clear logs', { error: error.message });
    }
  }

  // Get log statistics
  getLogStats() {
    try {
      const logs = this.getRecentLogs(1000);
      const stats = {
        total: logs.length,
        byLevel: {
          ERROR: 0,
          WARN: 0,
          INFO: 0,
          DEBUG: 0
        },
        lastHour: 0,
        lastDay: 0
      };
      
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;
      const oneDay = 24 * oneHour;
      
      logs.forEach(log => {
        if (log.level && stats.byLevel.hasOwnProperty(log.level)) {
          stats.byLevel[log.level]++;
        }
        
        if (log.timestamp) {
          const logTime = new Date(log.timestamp).getTime();
          if (now - logTime < oneHour) {
            stats.lastHour++;
          }
          if (now - logTime < oneDay) {
            stats.lastDay++;
          }
        }
      });
      
      return stats;
    } catch (error) {
      this.error('Failed to get log statistics', { error: error.message });
      return null;
    }
  }
}

// Create singleton instance
const logger = new Logger();

// Set up log rotation interval (every hour)
setInterval(() => {
  logger.rotateLog();
}, 60 * 60 * 1000);

module.exports = logger;