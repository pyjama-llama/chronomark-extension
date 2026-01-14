// Google Drive API Configuration Template
// ========================================
// COPY THIS FILE AND RENAME TO: config.js
// Then add your actual credentials from Google Cloud Console

const CONFIG = {
    // Replace with your Google Cloud OAuth Client ID
    // Get from: https://console.cloud.google.com/apis/credentials
    // Should look like: '123456789-abc.apps.googleusercontent.com'
    CLIENT_ID: 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com',

    // Optional: Replace with your API Key for better performance
    // Get from: https://console.cloud.google.com/apis/credentials
    API_KEY: 'YOUR_API_KEY_HERE',

    // Required OAuth scopes (don't change these)
    SCOPES: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.metadata.readonly',

    // Discovery docs for Google APIs (don't change)
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],

    // Files per page - adjust if needed (10-100)
    PAGE_SIZE: 50
};

// Export config
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
