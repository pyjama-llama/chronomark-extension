# 🎓 Project Guide for Beginners

Welcome! If you are new to coding or Chrome Extensions, this file explains exactly how **ChronoMark** is built.

---

## 🏗️ The Architecture (How it works)

This is a **Vanilla JavaScript** application. That means we didn't use any heavy frameworks like React or Vue. We just used standard web technologies that run directly in the browser.

### Why "Vanilla"?
1.  **Speed:** It loads instantly because there is no "library" to download.
2.  **Security:** Chrome doesn't like extensions running dynamic code (CSP). Plain JS is safer and approved faster.

---

## 📂 File Tour

Here is what each file does:

### 1. `manifest.json` (The ID Card)
This is the most important file for Chrome. It tells the browser:
- "My name is ChronoMark"
- "I need permission to save data (`storage`)"
- "My popup is `index.html`"

### 2. `index.html` (The Skeleton)
This is the structure of the app. It defines the Search Bar, the Filter buttons, and the containers where we put bookmarks.
- It uses standard HTML5 tags.
- It links to `css/style.css` for looks and `js/main.js` for logic.

### 3. `css/style.css` (The Skin)
This controls the colors, spacing, and animations.
- We use **CSS Variables** (like `--brand: #a78bfa`) at the top. Change these to change the theme entire app!
- We use **Flexbox** and **Grid** for layout.

### 4. `js/main.js` (The Brain)
This is where the magic happens. It handles:
- **State:** Keeping track of your bookmarks list in memory.
- **Render:** Taking that list and turning it into HTML cards on the screen.
- **Events:** Listening for clicks, typing, and keyboard shortcuts.
- **Storage:** Saving your data to Chrome's database (`chrome.storage.local`).

---

## 🧠 Key Concepts Used

### "State Management"
We keep all data in a global variable called `state`.
```javascript
const state = {
    bookmarks: [], // Array of your items
    activeFilter: 'all'
};
```
When you add a bookmark, we push it to this array, then call `render()` to update the screen.

### "DOM Manipulation"
Instead of letting a framework do it, we manually change the HTML:
```javascript
document.getElementById('countAll').textContent = 5;
```

### "Asynchronous Code"
Saving data takes time (milliseconds). We use `async/await` to wait for Chrome to finish saving before we show the "Success" message.

---

## 🤝 How to Contribute

1.  Make a change in `index.html` (e.g., change the title).
2.  Reload the extension in Chrome (`chrome://extensions` -> Refresh Icon).
3.  See your change instantly!

Happy coding!
