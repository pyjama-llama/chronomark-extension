# Setup Guide - Google Drive API

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select a project** → **New Project**
3. Name: `DriveTagger` (or anything you want)
4. Click **Create**

## Step 2: Enable Google Drive API

1. In the search bar, type "Drive API"
2. Click **Google Drive API**
3. Click **Enable**

## Step 3: Create OAuth Credentials

### 3a. Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (unless you have Google Workspace)
3. Fill in:
   - **App name:** DriveTagger
   - **User support email:** Your email
   - **Developer contact:** Your email
4. Click **Save and Continue**
5. **Scopes:** Click "Add or Remove Scopes"
   - Search for: `drive.readonly`
   - Check: `https://www.googleapis.com/auth/drive.readonly`
   - Click **Update**
6. Click **Save and Continue**
7. **Test users:** Add your Gmail address
8. Click **Save and Continue**

### 3b. Create OAuth Client ID

1. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
2. Application type: **Web application**
3. Name: `DriveTagger Web Client`
4. **Authorized JavaScript origins:**
   - `http://localhost:8000`
   - `http://localhost:3000`
   - `http://127.0.0.1:8000`
5. **Authorized redirect URIs:** (leave empty for now)
6. Click **Create**
7. **Copy the Client ID** (looks like: `123456789-abc.apps.googleusercontent.com`)

## Step 4: Create API Key (Optional but Recommended)

1. Go to **Credentials** → **Create Credentials** → **API Key**
2. Click **Restrict Key**
3. **API restrictions:** Select "Restrict key"
   - Check: **Google Drive API**
4. Click **Save**
5. **Copy the API Key**

## Step 5: Add Credentials to App

Edit `js/config.js`:

```javascript
const CONFIG = {
    // Paste your Client ID here
    CLIENT_ID: '123456789-abc.apps.googleusercontent.com',
    
    // Paste your API Key here (optional)
    API_KEY: 'AIzaSyAbc123...',
    
    // Required permissions
    SCOPES: 'https://www.googleapis.com/auth/drive.readonly'
};
```

## Step 6: Test

1. Start a local server:
   ```bash
   python3 -m http.server 8000
   ```

2. Open: `http://localhost:8000`

3. Click **Sign in with Google**

4. You should see a Google login popup

5. Accept permissions

6. Your Drive files should load!

## Troubleshooting

### "Origin not allowed" error
- Make sure you added `http://localhost:8000` to authorized origins
- Try `http://127.0.0.1:8000` instead
- Wait 5 minutes after adding origins (Google cache)

### "Access blocked: This app's request is invalid"
- You need to add yourself as a test user in OAuth consent screen
- Or publish the app (if ready for others)

### No files showing
- Check browser console for errors
- Make sure you accepted permissions
- Verify API is enabled in Google Cloud Console

## Production Deployment

When you're ready to deploy (Vercel, Netlify, etc.):

1. Add your production URL to authorized origins:
   - `https://yourdomain.com`
2. Update `js/config.js` with production URL
3. Deploy!

**Important:** Keep `js/config.js` in `.gitignore` if making repo public!
