const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const environment = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development' || !process.env.NODE_ENV,
  mongodbUri: process.env.MONGODB_URI || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  firebaseServiceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './firebase-service-account.json',
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',

  /**
   * Validates required environment variables on application startup.
   * Throws a descriptive error if any required variables are missing.
   */
  validate: () => {
    const requiredVars = [
      { key: 'MONGODB_URI', value: environment.mongodbUri, description: 'MongoDB connection string URI' },
    ];

    const missing = requiredVars.filter(v => !v.value || v.value.trim() === '');

    if (missing.length > 0) {
      const errorMsg = missing
        .map(m => `  - ${m.key}: ${m.description}`)
        .join('\n');
      throw new Error(`Missing required environment variables:\n${errorMsg}\nPlease check your .env file.`);
    }

    return true;
  },
};

module.exports = environment;
