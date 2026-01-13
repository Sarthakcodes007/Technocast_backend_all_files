const dotenv = require('dotenv');
const path = require('path');

// Load env vars from the root of agent_transfer
dotenv.config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  port: process.env.PORT || 3000,
  geminiApiKey: process.env.GEMINI_API_KEY,
  env: process.env.NODE_ENV || 'development',
};
