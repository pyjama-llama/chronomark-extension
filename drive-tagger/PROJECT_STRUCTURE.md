# Project Structure

```
drive-tagger/
│
├── index.html              # Main application
├── README.md               # Project overview
├── TODO.md                 # Deployment & sharing guide ⭐
├── .gitignore             # Protects credentials
│
├── docs/                   # 📚 All documentation
│   ├── QUICKSTART.md      # Get running in 5 min
│   ├── SETUP.md           # Google API setup guide
│   └── FEASIBILITY.md     # Project analysis
│
├── css/
│   ├── style.css          # Base styles (from ChronoMark)
│   └── custom.css         # Drive Tagger styles
│
├── js/
│   ├── config.js          # ⚠️ Your API credentials (git-ignored)
│   ├── config.example.js  # Template for testers
│   ├── drive-api.js       # Google Drive wrapper
│   ├── storage.js         # Tag storage (localStorage)
│   └── main.js            # Main app logic
│
└── icons/                  # App icons (empty for now)
```

## File Sizes
- **Total JS:** ~25 KB (uncompressed)
- **Total CSS:** ~26 KB
- **Total HTML:** ~8 KB
- **No dependencies:** Zero npm packages

## Key Files Explained

### User-Facing
- **index.html** - Single-page app, includes sign-in screen and file browser
- **README.md** - Start here for overview
- **TODO.md** - How to share with testers (Vercel, GitHub, etc.)

### Documentation (docs/)
- **QUICKSTART.md** - Fastest path to get running
- **SETUP.md** - Detailed Google Cloud Console setup
- **FEASIBILITY.md** - Project analysis, timeline, competitive landscape

### Code (js/)
- **main.js** - Main app logic (~500 lines)
  - State management
  - UI rendering
  - Event handling
  - Filter/search logic

- **drive-api.js** - Google Drive integration (~150 lines)
  - OAuth authentication
  - File listing
  - Thumbnail URLs
  - API helpers

- **storage.js** - Tag management (~150 lines)
  - localStorage CRUD
  - Import/export
  - Tag statistics
  - Favorites

- **config.js** - Your credentials (REQUIRED)
  - Google Client ID
  - API Key (optional)
  - OAuth scopes

### Styles (css/)
- **style.css** - Base design system (from ChronoMark)
  - Dark theme
  - Purple accent colors
  - Card layouts
  - Modal styles

- **custom.css** - Drive Tagger specific
  - Sign-in screen
  - File cards
  - Grid layout
  - Loading states

## What's Git-Ignored?
- `js/config.js` - Your actual credentials
- `.DS_Store` - Mac system files
- `node_modules/` - If you add any later

## Next Steps
1. Read **docs/QUICKSTART.md** to get running
2. Read **TODO.md** to learn how to share with testers
