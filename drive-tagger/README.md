# DriveTagger 🏷️

A visual file tagging system for Google Drive. Built with vanilla JavaScript for maximum speed.

## ✨ Features (MVP)

- **Browse Drive Files** - See all your Google Drive files with thumbnails
- **Tag Anything** - Add custom tags to any file
- **Filter Instantly** - Click tags to filter your files
- **Timeline View** - See files organized by date (like ChronoMark)
- **Grid View** - Visual browsing with large previews
- **Search** - Find files by name or tags
- **100% Client-Side** - No backend needed, all data stored in browser

## 🚀 Quick Start

### 1. Get Google API Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable **Google Drive API**
4. Create credentials → OAuth 2.0 Client ID
5. Add authorized JavaScript origin: `http://localhost:8000`
6. Copy your **Client ID**

**Detailed guide:** See [docs/SETUP.md](docs/SETUP.md)

### 2. Add Your Credentials

Edit `js/config.js` and add your Google API credentials:
```javascript
const CONFIG = {
    CLIENT_ID: 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com',
    API_KEY: 'YOUR_API_KEY_HERE'
};
```

### 3. Run Locally

```bash
# Simple Python server
python3 -m http.server 8000

# Or use any local server
# npx serve
# php -S localhost:8000
```

Open: `http://localhost:8000`

**Full quickstart guide:** See [docs/QUICKSTART.md](docs/QUICKSTART.md)

## 📚 Documentation

- **[Quick Start](docs/QUICKSTART.md)** - Get running in 5 minutes
- **[Setup Guide](docs/SETUP.md)** - Detailed Google API setup
- **[Feasibility Analysis](docs/FEASIBILITY.md)** - Project analysis & timeline
- **[TODO](TODO.md)** - Sharing with testers & deployment

## 🛠️ Tech Stack

- **Vanilla JavaScript** - No frameworks, no build step
- **Google Drive API v3** - File listing and metadata
- **Google Picker API** - File selection UI
- **LocalStorage** - Tag data storage (browser only)
- **CSS Variables** - Themeable design system

## 📁 Project Structure

```
drive-tagger/
├── index.html          # Main app
├── css/
│   └── style.css       # Design system (from ChronoMark)
├── js/
│   ├── config.js       # API credentials
│   ├── drive-api.js    # Google Drive API wrapper
│   ├── storage.js      # Tag storage (localStorage)
│   └── main.js         # App logic
└── icons/              # App icons
```

## 📁 Project Structure

```
drive-tagger/
├── index.html          # Main app
├── README.md           # You are here
├── TODO.md             # How to share with testers ⭐
├── docs/               # 📚 Documentation
│   ├── QUICKSTART.md
│   ├── SETUP.md
│   └── FEASIBILITY.md
├── css/                # Styles
├── js/                 # Application code
│   ├── config.js       ⚠️ Add your credentials here
│   ├── drive-api.js
│   ├── storage.js
│   └── main.js
└── icons/

```

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for detailed breakdown.

## 🎯 Roadmap


- [x] Project setup
- [ ] Google OAuth integration
- [ ] File browser with pagination
- [ ] Tag CRUD operations
- [ ] Timeline view
- [ ] Grid view
- [ ] Search & filter
- [ ] Dark mode
- [ ] Export/Import tags

## 🔐 Privacy

- **All data stays local** - tags stored in browser localStorage
- **No backend** - direct connection to Google Drive API
- **Read-only** - we only request `drive.readonly` permission

## 📄 License

MIT License - Free to use and modify!
