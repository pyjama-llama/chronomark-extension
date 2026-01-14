# Quick Start

## 1. Setup Google API
Follow `SETUP.md` for detailed instructions, or the quick version:
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable Google Drive API
4. Create OAuth 2.0 credentials
5. Add `http://localhost:8000` to authorized origins

## 2. Add Your Credentials
Copy your credentials to `js/config.js`:
```javascript
CLIENT_ID: 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com'
```

## 3. Run Local Server
```bash
# Python (recommended)
python3 -m http.server 8000

# OR Node.js
npx serve

# OR PHP
php -S localhost:8000
```

## 4. Open Browser
Go to: `http://localhost:8000`

Click "Sign in with Google" and you're done!

## Need Help?
- Setup issues: See `SETUP.md`
- API errors: Check browser console (F12)
- Still stuck: Check that your Client ID is correct in `js/config.js`
