const i18n = require('i18n');
const path = require('path');
const fs = require('fs');

class I18nConfig {
  constructor() {
    this.localesPath = path.join(__dirname, '../../locales');
    this.defaultLocale = process.env.DEFAULT_LANGUAGE || 'en';
    this.supportedLocales = (process.env.SUPPORTED_LANGUAGES || 'en,hi').split(',');
    this.initialized = false;
  }

  setupI18n(app) {
    // Ensure locales directory exists
    this.ensureLocalesDirectory();
    
    // Create locale files if they don't exist
    this.createLocaleFiles();

    // Configure i18n
    i18n.configure({
      locales: this.supportedLocales,
      defaultLocale: this.defaultLocale,
      directory: this.localesPath,
      objectNotation: true,
      updateFiles: false, // Don't auto-update files in production
      syncFiles: false,
      autoReload: process.env.NODE_ENV === 'development',
      cookie: 'lang',
      queryParameter: 'lang',
      directoryPermissions: '755',
      api: {
        '__': 't',
        '__n': 'tn'
      },
      register: global
    });

    // Initialize i18n middleware for Express
    if (app) {
      app.use(i18n.init);
      
      // Custom middleware to set locale based on request
      app.use((req, res, next) => {
        // Try to get locale from various sources
        let locale = this.defaultLocale;
        
        // 1. From query parameter
        if (req.query.lang && this.supportedLocales.includes(req.query.lang)) {
          locale = req.query.lang;
        }
        // 2. From header
        else if (req.headers['accept-language']) {
          const acceptedLanguages = req.headers['accept-language']
            .split(',')
            .map(lang => lang.split(';')[0].trim().toLowerCase());
          
          for (const lang of acceptedLanguages) {
            if (this.supportedLocales.includes(lang)) {
              locale = lang;
              break;
            }
            // Check for language without country code (e.g., 'en' from 'en-US')
            const langCode = lang.split('-')[0];
            if (this.supportedLocales.includes(langCode)) {
              locale = langCode;
              break;
            }
          }
        }
        // 3. From cookie
        else if (req.cookies && req.cookies.lang && this.supportedLocales.includes(req.cookies.lang)) {
          locale = req.cookies.lang;
        }
        
        req.setLocale(locale);
        res.locals.locale = locale;
        next();
      });
    }

    this.initialized = true;
    return i18n;
  }

  ensureLocalesDirectory() {
    if (!fs.existsSync(this.localesPath)) {
      fs.mkdirSync(this.localesPath, { recursive: true });
    }
  }

  createLocaleFiles() {
    const localeData = {
      en: {
        "api": {
          "success": "Success",
          "error": "Error",
          "not_found": "Not found",
          "validation_error": "Validation error",
          "unauthorized": "Unauthorized",
          "forbidden": "Forbidden",
          "internal_error": "Internal server error"
        },
        "drone": {
          "query_created": "Drone survey query created successfully",
          "query_updated": "Drone survey query updated successfully",
          "query_deleted": "Drone survey query deleted successfully",
          "query_not_found": "Drone survey query not found",
          "status_updated": "Query status updated successfully",
          "invalid_status": "Invalid status transition"
        },
        "infection": {
          "query_created": "Infection detection query created successfully",
          "query_updated": "Infection detection query updated successfully",
          "query_deleted": "Infection detection query deleted successfully",
          "query_not_found": "Infection detection query not found",
          "analysis_completed": "Analysis completed successfully",
          "analysis_failed": "Analysis failed"
        },
        "session": {
          "created": "Session created successfully",
          "updated": "Session updated successfully",
          "deleted": "Session deleted successfully",
          "not_found": "Session not found",
          "expired": "Session has expired"
        },
        "upload": {
          "success": "File uploaded successfully",
          "failed": "File upload failed",
          "invalid_type": "Invalid file type",
          "too_large": "File too large",
          "not_found": "File not found"
        },
        "validation": {
          "required": "This field is required",
          "invalid_phone": "Invalid phone number format",
          "invalid_email": "Invalid email format",
          "min_length": "Minimum length is {{min}} characters",
          "max_length": "Maximum length is {{max}} characters",
          "invalid_number": "Must be a valid number",
          "invalid_date": "Must be a valid date"
        }
      },
      hi: {
        "api": {
          "success": "सफलता",
          "error": "त्रुटि",
          "not_found": "नहीं मिला",
          "validation_error": "सत्यापन त्रुटि",
          "unauthorized": "अनधिकृत",
          "forbidden": "निषिद्ध",
          "internal_error": "आंतरिक सर्वर त्रुटि"
        },
        "drone": {
          "query_created": "ड्रोन सर्वेक्षण क्वेरी सफलतापूर्वक बनाई गई",
          "query_updated": "ड्रोन सर्वेक्षण क्वेरी सफलतापूर्वक अपडेट की गई",
          "query_deleted": "ड्रोन सर्वेक्षण क्वेरी सफलतापूर्वक हटाई गई",
          "query_not_found": "ड्रोन सर्वेक्षण क्वेरी नहीं मिली",
          "status_updated": "क्वेरी स्थिति सफलतापूर्वक अपडेट की गई",
          "invalid_status": "अमान्य स्थिति परिवर्तन"
        },
        "infection": {
          "query_created": "संक्रमण पहचान क्वेरी सफलतापूर्वक बनाई गई",
          "query_updated": "संक्रमण पहचान क्वेरी सफलतापूर्वक अपडेट की गई",
          "query_deleted": "संक्रमण पहचान क्वेरी सफलतापूर्वक हटाई गई",
          "query_not_found": "संक्रमण पहचान क्वेरी नहीं मिली",
          "analysis_completed": "विश्लेषण सफलतापूर्वक पूरा हुआ",
          "analysis_failed": "विश्लेषण असफल"
        },
        "session": {
          "created": "सत्र सफलतापूर्वक बनाया गया",
          "updated": "सत्र सफलतापूर्वक अपडेट किया गया",
          "deleted": "सत्र सफलतापूर्वक हटाया गया",
          "not_found": "सत्र नहीं मिला",
          "expired": "सत्र समाप्त हो गया है"
        },
        "upload": {
          "success": "फ़ाइल सफलतापूर्वक अपलोड की गई",
          "failed": "फ़ाइल अपलोड असफल",
          "invalid_type": "अमान्य फ़ाइल प्रकार",
          "too_large": "फ़ाइल बहुत बड़ी है",
          "not_found": "फ़ाइल नहीं मिली"
        },
        "validation": {
          "required": "यह फ़ील्ड आवश्यक है",
          "invalid_phone": "अमान्य फोन नंबर प्रारूप",
          "invalid_email": "अमान्य ईमेल प्रारूप",
          "min_length": "न्यूनतम लंबाई {{min}} वर्ण है",
          "max_length": "अधिकतम लंबाई {{max}} वर्ण है",
          "invalid_number": "एक वैध संख्या होनी चाहिए",
          "invalid_date": "एक वैध तारीख होनी चाहिए"
        }
      }
    };

    // Create locale files
    this.supportedLocales.forEach(locale => {
      const filePath = path.join(this.localesPath, `${locale}.json`);
      if (!fs.existsSync(filePath)) {
        const data = localeData[locale] || localeData[this.defaultLocale];
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      }
    });
  }

  // Helper method to get translation
  t(key, locale = null, options = {}) {
    if (!this.initialized) {
      return key;
    }
    
    if (locale) {
      return i18n.__({ phrase: key, locale }, options);
    }
    return i18n.__(key, options);
  }

  // Helper method to get plural translation
  tn(key, count, locale = null, options = {}) {
    if (!this.initialized) {
      return key;
    }
    
    if (locale) {
      return i18n.__n({ singular: key, plural: key, count, locale }, options);
    }
    return i18n.__n(key, count, options);
  }

  // Get available locales
  getLocales() {
    return this.supportedLocales;
  }

  // Check if locale is supported
  isLocaleSupported(locale) {
    return this.supportedLocales.includes(locale);
  }

  // Get locale data
  getLocaleData(locale) {
    if (!this.isLocaleSupported(locale)) {
      return null;
    }
    
    try {
      const filePath = path.join(this.localesPath, `${locale}.json`);
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading locale data for ${locale}:`, error);
      return null;
    }
  }

  // Update locale data
  updateLocaleData(locale, data) {
    if (!this.isLocaleSupported(locale)) {
      throw new Error(`Locale ${locale} is not supported`);
    }
    
    try {
      const filePath = path.join(this.localesPath, `${locale}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (error) {
      console.error(`Error updating locale data for ${locale}:`, error);
      return false;
    }
  }

  // Add new translation key
  addTranslation(key, translations) {
    this.supportedLocales.forEach(locale => {
      if (translations[locale]) {
        const localeData = this.getLocaleData(locale) || {};
        this.setNestedProperty(localeData, key, translations[locale]);
        this.updateLocaleData(locale, localeData);
      }
    });
  }

  // Helper to set nested property
  setNestedProperty(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!(keys[i] in current)) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  // Get translation statistics
  getTranslationStats() {
    const stats = {
      locales: this.supportedLocales.length,
      keys: {},
      coverage: {}
    };
    
    this.supportedLocales.forEach(locale => {
      const data = this.getLocaleData(locale);
      if (data) {
        const keyCount = this.countKeys(data);
        stats.keys[locale] = keyCount;
      }
    });
    
    // Calculate coverage (compared to default locale)
    const defaultKeys = stats.keys[this.defaultLocale] || 0;
    this.supportedLocales.forEach(locale => {
      if (locale !== this.defaultLocale) {
        const localeKeys = stats.keys[locale] || 0;
        stats.coverage[locale] = defaultKeys > 0 ? (localeKeys / defaultKeys * 100).toFixed(2) : 0;
      }
    });
    
    return stats;
  }

  // Count keys in nested object
  countKeys(obj, count = 0) {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        count = this.countKeys(obj[key], count);
      } else {
        count++;
      }
    }
    return count;
  }
}

// Create singleton instance
const i18nConfig = new I18nConfig();

module.exports = {
  setupI18n: (app) => i18nConfig.setupI18n(app),
  t: (key, locale, options) => i18nConfig.t(key, locale, options),
  tn: (key, count, locale, options) => i18nConfig.tn(key, count, locale, options),
  getLocales: () => i18nConfig.getLocales(),
  isLocaleSupported: (locale) => i18nConfig.isLocaleSupported(locale),
  getLocaleData: (locale) => i18nConfig.getLocaleData(locale),
  updateLocaleData: (locale, data) => i18nConfig.updateLocaleData(locale, data),
  addTranslation: (key, translations) => i18nConfig.addTranslation(key, translations),
  getTranslationStats: () => i18nConfig.getTranslationStats(),
  i18nConfig
};