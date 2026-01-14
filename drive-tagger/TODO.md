# TODO: Sharing Drive Tagger with Testers

## ✅ Before You Share

### 1. Test It Yourself First
- [ ] Set up your Google OAuth credentials ([docs/SETUP.md](docs/SETUP.md))
- [ ] Test sign-in flow works
- [ ] Verify files load from your Drive
- [ ] Test adding/removing tags
- [ ] Test all filter buttons work
- [ ] Test search functionality
- [ ] Test export/import tags

### 2. Clean Up for Sharing
- [ ] Remove your personal Google credentials from `js/config.js`
- [ ] Create `js/config.example.js` (template for testers)
- [ ] Test that code works with example config
- [ ] Update README with clear "For Testers" section

---

## 🚀 Option 1: Quick Share (Friends & Family)

**Best for:** 1-5 testers who trust you

### Steps:
1. **Zip the project**
   ```bash
   cd /Users/victorb/Documents/06_chronos/10_claude
   zip -r drive-tagger.zip drive-tagger/ -x "*.DS_Store" "drive-tagger/js/config.js"
   ```

2. **Share via:**
   - Email attachment
   - Dropbox/Google Drive link
   - WeTransfer

3. **Send them these instructions:**
   > "Hey! I built a visual file tagger for Google Drive. Here's how to test it:
   > 
   > 1. Unzip the folder
   > 2. Follow docs/QUICKSTART.md to set up Google OAuth (15 min)
   > 3. Run `python3 -m http.server 8000` in the folder
   > 4. Open http://localhost:8000
   > 
   > Let me know what you think!"

**Pros:** ✅ Fast, no setup needed  
**Cons:** ❌ Each tester needs their own Google OAuth setup

---

## 🌐 Option 2: Deploy to Web (Recommended)

**Best for:** 10+ testers, public beta

### A. Deploy to Vercel (Free, 5 minutes)

1. **Create GitHub repo** (if not already done)
   ```bash
   cd drive-tagger
   git init
   git add .
   git commit -m "Initial commit: Drive Tagger MVP"
   ```

2. **Create repo on GitHub.com**
   - Go to https://github.com/new
   - Name: `drive-tagger`
   - Visibility: **Private** or **Public** (your choice)
   - Don't initialize with README
   - Copy the commands they show

3. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/drive-tagger.git
   git branch -M main
   git push -u origin main
   ```

4. **Deploy to Vercel**
   - Go to https://vercel.com (sign in with GitHub)
   - Click "New Project"
   - Import your `drive-tagger` repo
   - Click "Deploy" (no config needed!)
   - You'll get a URL like: `drive-tagger.vercel.app`

5. **Update Google OAuth**
   - Go to Google Cloud Console
   - Add your Vercel URL to authorized origins:
     - `https://drive-tagger.vercel.app`
   - Update `js/config.js` in GitHub with your Client ID
   - Vercel will auto-redeploy

6. **Share the link!**
   > "Try my Drive file tagger: https://drive-tagger.vercel.app
   > 
   > Just click 'Sign in with Google' and it'll show your Drive files with tagging!"

**Pros:** ✅ No setup for testers, ✅ Easy to update  
**Cons:** ⚠️ Your Google Client ID is public (but that's okay for MVP)

### B. Deploy to Netlify (Alternative)

Same process as Vercel, just use https://netlify.com instead

---

## 📱 Option 3: Make It Installable (PWA)

**Best for:** Advanced users who want offline access

### Steps:

1. **Add manifest.json**
   ```bash
   # I can create this for you if you want
   ```

2. **Add service worker**
   ```bash
   # For offline caching
   ```

3. **Deploy to Vercel/Netlify**

4. **Users can "Add to Home Screen"**

---

## 🛡️ Option 4: Chrome Extension (Future)

**Best for:** Wide distribution, easy installation

### Steps:
1. Create `manifest.json` for extension
2. Package into .zip
3. Submit to Chrome Web Store ($5 one-time fee)

**Time needed:** 4-6 hours to convert  
**Benefit:** Users can install with one click

---

## 📋 Tester Checklist (What to Ask Them)

Send this form to testers:

```
Thanks for testing Drive Tagger! Please answer:

1. Were you able to sign in with Google? (Yes/No)
2. Did your Drive files load? (Yes/No/Partially)
3. Were you able to add tags? (Yes/No)
4. Did filtering by tags work? (Yes/No)
5. What's the ONE thing you wish it had?
6. Would you pay $5/mo for this? (Yes/Maybe/No)
7. Any bugs or confusing parts?

Thanks! - Victor
```

---

## 🎯 Recommended Approach

**For your first 5 testers:**
→ Use **Option 2A (Vercel)** - fastest and easiest

**Why:**
- ✅ They just click a link (no setup)
- ✅ You can push updates instantly
- ✅ Free hosting
- ✅ HTTPS (required for Google OAuth)
- ✅ Professional-looking URL

**Steps:**
1. Create GitHub repo (5 min)
2. Deploy to Vercel (3 min)
3. Update Google OAuth with Vercel URL (2 min)
4. Share link with testers (1 min)

**Total time:** 15 minutes to be live!

---

## 🚨 Important: Security Notes

### What's Safe to Share:
- ✅ All code (it's client-side only)
- ✅ Your Google Client ID (it's meant to be public)
- ✅ Your Vercel/production URL

### What to NEVER Share:
- ❌ Your `js/config.js` with real credentials (but Client ID alone is fine)
- ❌ Any API keys you might add later
- ❌ Test user data

### For Public Repos:
If making your GitHub repo public:
- Keep `js/config.js` in `.gitignore` ✅ (already done)
- Use environment variables for production
- Add `js/config.example.js` as template

---

## 🎬 Quick Start: Get Live in 15 Minutes

```bash
# 1. Create GitHub repo
cd drive-tagger
git init
git add .
git commit -m "Initial commit"

# 2. Push to GitHub (create repo first on github.com)
git remote add origin https://github.com/YOUR_USERNAME/drive-tagger.git
git push -u origin main

# 3. Go to vercel.com
# - Sign in with GitHub
# - Import drive-tagger repo
# - Click Deploy
# - Copy your URL

# 4. Update Google OAuth
# - Add https://YOUR_URL.vercel.app to authorized origins

# 5. Share! 🎉
```

---

## 📞 Need Help?

If anything goes wrong:
1. Check `docs/SETUP.md` for Google OAuth issues
2. Check Vercel logs for deployment errors
3. Check browser console (F12) for JavaScript errors

Common issues:
- "Sign-in failed" → Check Google OAuth authorized origins
- "No files showing" → Check Drive API is enabled
- "Can't load page" → Check Vercel deployment logs
