# 🚀 ChronoMark Deployment Guide

This guide will help you set up your contacts, back up your code to GitHub, and prepare for release.

## Pre-Release Steps (Protecting Your Code)
Before you share your extension, you want to **obfuscate** your code. This scrambles your logic into gibberish so people can't easily steal your hard work.

### 1. Protect & Build
Open your terminal in the project folder and run:
```bash
npm run build
```
**What this does:**
- Creates a new `dist/` folder.
- Copies your HTML, CSS, and icons.
- **Scrambles (Obfuscates)** your JavaScript files inside `dist/js/main.js`.
- Your original code in `js/main.js` stays safe and readable for you.

---

## 1. Setup Contacts & Donations
You need to replace the placeholder links in `index.html`.

### ☕ Buy Me A Coffee (Donations)
1. Go to [buymeacoffee.com](https://www.buymeacoffee.com/) and create a free account.
2. You will get a link like `buymeacoffee.com/yourname`.
3. Open `index.html` in your editor.
4. Search for `donateLink`.
5. Replace `https://www.buymeacoffee.com/yourname` with your actual link.

### 📧 Support Email
1. Open `index.html`.
2. Find `mailto:support@chronomark.app`.
3. Replace it with your actual email address.

---

## 2. Backup to GitHub (Private Repo)
Follow these steps to safely store your code in the cloud.

### Prerequisites
- You need a [GitHub Account](https://github.com).
- You need `git` installed on your computer.

### Step-by-Step
1. **Create Repo:** Go to GitHub.com -> New Repository.
   - Name: `chronomark-extension`
   - Visibility: **Private** (Important!)
   - Do NOT initialize with README/license (we have them).
   - Click **Create repository**.

2. **Initialize Local Git:**
   Open your terminal in the project folder and run:
   ```bash
   # Initialize git
   git init

   # Create a .gitignore file (to ignore junk)
   echo ".DS_Store" > .gitignore
   echo "v1_stable_backup/" >> .gitignore

   # Add all files
   git add .

   # Commit (Save)
   git commit -m "Initial commit: v1.0 Release Candidate"
   ```

3. **Connect to GitHub:**
   Copy the command from your GitHub page that looks like this:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/chronomark-extension.git
   ```
   Run it in your terminal.

4. **Push (Upload):**
   ```bash
   git branch -M main
   git push -u origin main
   ```

---

## 3. How to Update Later
Whenever you make changes (like fixing a bug):

1. **Save changes** within git:
   ```bash
   git add .
   git commit -m "Description of what I changed"
   ```

2. **Upload to GitHub:**
   ```bash
   git push
   ```

---

## 4. Publishing to Chrome Web Store (Optional)
When you are ready to share with the world:

1. **Build & Zip:** Run `npm run build`. This will automatically obfuscate your code and create a file named `chronomark_v1.0.0.zip` in your main folder.
2. **Upload:**
   - Go to [Chrome Developer Dashboard](https://chrome.google.com/webstore/developer/dashboard).
   - Pay the $5 one-time fee (if first time).
   - Upload the `chronomark_v1.0.0.zip` file.
3. **Details:** Fill in the descriptions and upload screenshots.
4. **Publish:** Submit for review!

**Good luck! 🚀**
