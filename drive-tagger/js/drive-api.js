// Google Drive API Wrapper
// ========================

const DriveAPI = {
    isSignedIn: false,
    accessToken: null,

    // Initialize Google API
    async init() {
        return new Promise((resolve, reject) => {
            gapi.load('client:auth2', async () => {
                try {
                    await gapi.client.init({
                        apiKey: CONFIG.API_KEY,
                        clientId: CONFIG.CLIENT_ID,
                        discoveryDocs: CONFIG.DISCOVERY_DOCS,
                        scope: CONFIG.SCOPES
                    });

                    // Listen for sign-in state changes
                    gapi.auth2.getAuthInstance().isSignedIn.listen(this.updateSigninStatus.bind(this));

                    // Check initial sign-in status
                    this.updateSigninStatus(gapi.auth2.getAuthInstance().isSignedIn.get());

                    resolve();
                } catch (error) {
                    console.error('Error initializing Drive API:', error);
                    reject(error);
                }
            });
        });
    },

    // Update sign-in status
    updateSigninStatus(isSignedIn) {
        this.isSignedIn = isSignedIn;
        if (isSignedIn) {
            this.accessToken = gapi.auth.getToken().access_token;
            window.dispatchEvent(new CustomEvent('drive-signed-in'));
        } else {
            window.dispatchEvent(new CustomEvent('drive-signed-out'));
        }
    },

    // Sign in
    async signIn() {
        try {
            await gapi.auth2.getAuthInstance().signIn();
        } catch (error) {
            console.error('Error signing in:', error);
            throw error;
        }
    },

    // Sign out
    async signOut() {
        try {
            await gapi.auth2.getAuthInstance().signOut();
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    },

    // List files from Drive
    async listFiles(pageToken = null, query = null) {
        try {
            const params = {
                pageSize: CONFIG.PAGE_SIZE,
                fields: 'nextPageToken, files(id, name, mimeType, thumbnailLink, iconLink, webViewLink, createdTime, modifiedTime, size, owners, starred)',
                orderBy: 'modifiedTime desc'
            };

            if (pageToken) {
                params.pageToken = pageToken;
            }

            if (query) {
                params.q = query;
            }

            const response = await gapi.client.drive.files.list(params);
            return response.result;
        } catch (error) {
            console.error('Error listing files:', error);
            throw error;
        }
    },

    // Search files
    async searchFiles(searchTerm) {
        const query = `name contains '${searchTerm}' and trashed=false`;
        return this.listFiles(null, query);
    },

    // Get file metadata
    async getFile(fileId) {
        try {
            const response = await gapi.client.drive.files.get({
                fileId: fileId,
                fields: 'id, name, mimeType, thumbnailLink, iconLink, webViewLink, createdTime, modifiedTime, size, owners, starred'
            });
            return response.result;
        } catch (error) {
            console.error('Error getting file:', error);
            throw error;
        }
    },

    // Get file thumbnail URL (with auth token)
    getThumbnailUrl(file) {
        if (file.thumbnailLink) {
            return file.thumbnailLink.replace('=s220', '=s400');
        }
        return file.iconLink || null;
    },

    // Get MIME type category
    getFileCategory(mimeType) {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.includes('pdf')) return 'pdf';
        if (mimeType.includes('document')) return 'document';
        if (mimeType.includes('spreadsheet')) return 'spreadsheet';
        if (mimeType.includes('presentation')) return 'presentation';
        if (mimeType.includes('folder')) return 'folder';
        return 'file';
    },

    // Format file size
    formatFileSize(bytes) {
        if (!bytes) return 'Unknown';
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }
};
