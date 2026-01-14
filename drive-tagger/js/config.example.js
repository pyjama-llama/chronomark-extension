// EXAMPLE Configuration File
// =========================
// This is a TEMPLATE - copy this to config.js and add your credentials

const CONFIG = {
    // TODO: Replace with your Google Cloud OAuth Client ID
    // Instructions: https://github.com/YOUR_USERNAME/drive-tagger/blob/main/docs/SETUP.md
    // 
    // Get from: https://console.cloud.google.com/apis/credentials
    // Should look like: '123456789-abc123.apps.googleusercontent.com'
    CLIENT_ID: 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com',

    // Optional: Replace with your API Key for better performance
    // Get from: https://console.cloud.google.com/apis/credentials
    API_KEY: 'YOUR_API_KEY_HERE',

    // Required OAuth scopes (don't change these unless you know what you're doing)
    SCOPES: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.metadata.readonly',

    // Discovery docs for Google APIs (don't change)
    DISCOVERY_DOCS: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],

    // Files per page - adjust if needed (10-100)
    PAGE_SIZE: 50
};

// Export config for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
