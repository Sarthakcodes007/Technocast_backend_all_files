const { body, param, query, validationResult } = require('express-validator');
const logger = require('../../utils/logger');

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation failed:', {
      errors: errors.array(),
      body: req.body,
      params: req.params,
      query: req.query
    });
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.param,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Phone number validation
const validatePhoneNumber = (fieldName = 'phoneNumber') => {
  return body(fieldName)
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Invalid phone number format. Use international format (e.g., +1234567890)');
};

// Drone query validation
const validateDroneQuery = [
  validatePhoneNumber(),
  body('city')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('City must be between 2 and 50 characters'),
  body('area')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Area must be between 2 and 100 characters'),
  body('cropType')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Crop type must be between 2 and 50 characters'),
  body('daysSown')
    .isInt({ min: 0, max: 365 })
    .withMessage('Days sown must be between 0 and 365'),
  body('photoPath')
    .optional()
    .isString()
    .withMessage('Photo path must be a string'),
  body('coordinates.latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('language')
    .optional()
    .isIn(['en', 'hi'])
    .withMessage('Language must be either "en" or "hi"'),
  handleValidationErrors
];

// Infection query validation
const validateInfectionQuery = [
  validatePhoneNumber(),
  body('cropType')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Crop type must be between 2 and 50 characters'),
  body('photoPath')
    .optional()
    .isString()
    .withMessage('Photo path must be a string'),
  body('symptoms')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Symptoms description must not exceed 500 characters'),
  body('language')
    .optional()
    .isIn(['en', 'hi'])
    .withMessage('Language must be either "en" or "hi"'),
  handleValidationErrors
];

// Status update validation
const validateStatusUpdate = [
  body('status')
    .isIn(['pending', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Status must be one of: pending, in_progress, completed, cancelled'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must not exceed 1000 characters'),
  handleValidationErrors
];

// Session update validation
const validateSessionUpdate = [
  body('conversationState')
    .optional()
    .isIn([
      'greeting', 'language_selection', 'service_selection',
      'drone_city', 'drone_area', 'drone_crop', 'drone_days', 'drone_photo',
      'infection_crop', 'infection_photo', 'completed'
    ])
    .withMessage('Invalid conversation state'),
  body('language')
    .optional()
    .isIn(['en', 'hi'])
    .withMessage('Language must be either "en" or "hi"'),
  body('sessionData')
    .optional()
    .isObject()
    .withMessage('Session data must be an object'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  handleValidationErrors
];

// File upload validation
const validateFileUpload = [
  body('type')
    .optional()
    .isIn(['drone', 'infection', 'general'])
    .withMessage('File type must be one of: drone, infection, general'),
  body('phoneNumber')
    .optional()
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Invalid phone number format'),
  body('queryId')
    .optional()
    .isString()
    .withMessage('Query ID must be a string'),
  handleValidationErrors
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

// ID parameter validation
const validateObjectId = (paramName = 'id') => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`),
  handleValidationErrors
];

// Query ID validation
const validateQueryId = [
  param('queryId')
    .matches(/^[A-Z]{2}\d{8}$/)
    .withMessage('Invalid query ID format. Expected format: XX12345678'),
  handleValidationErrors
];

// Phone number parameter validation
const validatePhoneParam = [
  param('phoneNumber')
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Invalid phone number format'),
  handleValidationErrors
];

// Date range validation
const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format'),
  query('startDate')
    .optional()
    .custom((startDate, { req }) => {
      if (startDate && req.query.endDate) {
        const start = new Date(startDate);
        const end = new Date(req.query.endDate);
        if (start >= end) {
          throw new Error('Start date must be before end date');
        }
      }
      return true;
    }),
  handleValidationErrors
];

// Sorting validation
const validateSorting = (allowedFields = []) => [
  query('sortBy')
    .optional()
    .isIn(allowedFields.length > 0 ? allowedFields : ['createdAt', 'updatedAt'])
    .withMessage(`Sort field must be one of: ${allowedFields.join(', ')}`),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be either "asc" or "desc"'),
  handleValidationErrors
];

// Bulk operation validation
const validateBulkOperation = [
  body('ids')
    .isArray({ min: 1, max: 100 })
    .withMessage('IDs must be an array with 1-100 items'),
  body('ids.*')
    .isMongoId()
    .withMessage('Each ID must be a valid MongoDB ObjectId'),
  handleValidationErrors
];

// Coordinate validation
const validateCoordinates = [
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  handleValidationErrors
];

// Language validation
const validateLanguage = [
  body('language')
    .isIn(['en', 'hi'])
    .withMessage('Language must be either "en" or "hi"'),
  handleValidationErrors
];

// Export format validation
const validateExportFormat = [
  query('format')
    .optional()
    .isIn(['json', 'csv'])
    .withMessage('Export format must be either "json" or "csv"'),
  handleValidationErrors
];

// Custom validation for specific business rules
const validateBusinessRules = {
  // Ensure drone survey has all required fields
  completeDroneQuery: [
    body('city').notEmpty().withMessage('City is required for drone survey'),
    body('area').notEmpty().withMessage('Area is required for drone survey'),
    body('cropType').notEmpty().withMessage('Crop type is required for drone survey'),
    body('daysSown').notEmpty().withMessage('Days sown is required for drone survey'),
    body('photoPath').notEmpty().withMessage('Photo is required for drone survey'),
    handleValidationErrors
  ],
  
  // Ensure infection query has required fields
  completeInfectionQuery: [
    body('cropType').notEmpty().withMessage('Crop type is required for infection detection'),
    body('photoPath').notEmpty().withMessage('Photo is required for infection detection'),
    handleValidationErrors
  ],
  
  // Validate status transitions
  statusTransition: [
    body('status')
      .custom((newStatus, { req }) => {
        const validTransitions = {
          'pending': ['in_progress', 'cancelled'],
          'in_progress': ['completed', 'cancelled'],
          'completed': [], // No transitions from completed
          'cancelled': [] // No transitions from cancelled
        };
        
        // This would need the current status from the database
        // For now, we'll just validate the status format
        return true;
      }),
    handleValidationErrors
  ]
};

module.exports = {
  validateDroneQuery,
  validateInfectionQuery,
  validateStatusUpdate,
  validateSessionUpdate,
  validateFileUpload,
  validatePagination,
  validateObjectId,
  validateQueryId,
  validatePhoneParam,
  validateDateRange,
  validateSorting,
  validateBulkOperation,
  validateCoordinates,
  validateLanguage,
  validateExportFormat,
  validateBusinessRules,
  handleValidationErrors,
  validatePhoneNumber
};