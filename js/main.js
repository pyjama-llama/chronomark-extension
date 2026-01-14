// ChronoMark - Vanilla JavaScript Version
// ========================================

// State
const state = {
    bookmarks: [],
    searchQuery: '',
    activeFilter: 'all',
    viewMode: 'timeline',
    sortMode: 'recent',
    pendingUrl: '',
    previewTitle: '',
    fetchedImage: '',
    currentTags: [],
    undoItem: null,
    undoTimeout: null
};

// DOM Elements
const elements = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    attachEventListeners();
    loadBookmarks();
    checkCurrentTab();
});

function checkCurrentTab() {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            if (tabs && tabs[0] && tabs[0].url) {
                // Ignore internal chrome URLs or new tab pages
                if (!tabs[0].url.startsWith('chrome://') && !tabs[0].url.startsWith('edge://') && tabs[0].url !== 'about:blank') {
                    elements.urlInput.value = tabs[0].url;

                    // Capture Mode: Hide clutter
                    if (elements.mainContent) elements.mainContent.style.display = 'none';
                    if (elements.navFilters) elements.navFilters.style.display = 'none';

                    // Auto-trigger analysis
                    elements.analyzeBtn.click();
                }
            }
        });
    }
}

function cacheElements() {
    elements.urlInput = document.getElementById('urlInput');
    elements.analyzeBtn = document.getElementById('analyzeBtn');
    elements.searchInput = document.getElementById('searchInput');
    elements.mainContent = document.getElementById('mainContent');
    elements.bookmarksContainer = document.getElementById('bookmarksContainer');
    elements.timelineSpine = document.getElementById('timelineSpine');
    elements.filterContainer = document.getElementById('filterContainer');
    elements.countAll = document.getElementById('countAll');
    elements.countFavorites = document.getElementById('countFavorites');
    elements.countUnread = document.getElementById('countUnread');
    elements.countRead = document.getElementById('countRead');
    elements.exportBtn = document.getElementById('exportBtn');
    elements.importInput = document.getElementById('importInput');
    elements.expandBtn = document.getElementById('expandBtn');

    // Success View
    elements.successView = document.getElementById('successView');
    elements.successMessage = document.getElementById('successMessage');
    elements.navFilters = document.querySelector('.nav-lower'); // Access by class
    elements.closePopupBtn = document.getElementById('closePopupBtn');
    elements.openDashboardBtn = document.getElementById('openDashboardBtn');

    // Modal
    elements.modalOverlay = document.getElementById('modalOverlay');
    elements.modalVisual = document.getElementById('modalVisual');
    elements.previewTitle = document.getElementById('previewTitle');
    elements.tagChips = document.getElementById('tagChips');
    elements.tagInput = document.getElementById('tagInput');
    elements.discardBtn = document.getElementById('discardBtn');
    elements.saveBtn = document.getElementById('saveBtn');

    // View/Sort buttons
    elements.viewTimeline = document.getElementById('viewTimeline');
    elements.viewGrid = document.getElementById('viewGrid');
    elements.sortRecent = document.getElementById('sortRecent');
    elements.sortTagCount = document.getElementById('sortTagCount');

    // Undo toast
    elements.undoToast = document.getElementById('undoToast');
    elements.undoBtn = document.getElementById('undoBtn');
    elements.closeToast = document.getElementById('closeToast');
}

function attachEventListeners() {
    // Analyze button & Enter key
    elements.analyzeBtn.addEventListener('click', analyzeLink);
    elements.urlInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') analyzeLink();
    });

    // Search
    elements.searchInput.addEventListener('input', () => {
        state.searchQuery = elements.searchInput.value;
        render();
    });

    // View mode buttons
    elements.viewTimeline.addEventListener('click', () => setViewMode('timeline'));
    elements.viewGrid.addEventListener('click', () => setViewMode('grid'));

    // Sort mode buttons
    elements.sortRecent.addEventListener('click', () => setSortMode('recent'));
    elements.sortTagCount.addEventListener('click', () => setSortMode('tagCount'));

    // Modal events
    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) cancelCapture();
    });
    elements.discardBtn.addEventListener('click', cancelCapture);
    elements.saveBtn.addEventListener('click', saveBookmark);
    elements.tagInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
        }
    });

    // Filter container (event delegation)
    elements.filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.pill');
        if (btn && btn.dataset.filter) {
            setActiveFilter(btn.dataset.filter);
        }
    });

    // Undo toast
    elements.undoBtn.addEventListener('click', restoreItem);
    elements.closeToast.addEventListener('click', () => {
        elements.undoToast.style.display = 'none';
        state.undoItem = null;
    });

    // Import / Export / Expand
    if (elements.exportBtn) elements.exportBtn.addEventListener('click', exportData);
    if (elements.importInput) elements.importInput.addEventListener('change', importData);
    if (elements.expandBtn) elements.expandBtn.addEventListener('click', openFullscreen);

    // Success View Actions
    if (elements.closePopupBtn) elements.closePopupBtn.addEventListener('click', () => window.close());
    if (elements.openDashboardBtn) elements.openDashboardBtn.addEventListener('click', openFullscreen);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.modalOverlay.style.display !== 'none') {
            cancelCapture();
        }
    });
}

// ==================
// Storage Functions
// ==================

async function loadBookmarks() {
    // Try Chrome storage first
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        try {
            const result = await chrome.storage.local.get(['chronoData']);
            if (result.chronoData) {
                state.bookmarks = result.chronoData;
                render();
                return;
            }
        } catch (e) {
            console.error('Chrome storage failed:', e);
        }
    }

    // Fallback to localStorage
    try {
        const stored = localStorage.getItem('chronoData');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                state.bookmarks = parsed.filter(b => b && b.url && b.title);
            }
        }
    } catch (e) {
        console.error('localStorage failed:', e);
        state.bookmarks = [];
    }

    render();
}

async function saveToStorage() {
    try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            await chrome.storage.local.set({ chronoData: JSON.parse(JSON.stringify(state.bookmarks)) });
            return true;
        }
        localStorage.setItem('chronoData', JSON.stringify(state.bookmarks));
        return true;
    } catch (e) {
        console.error('Save failed:', e);
        alert('Failed to save. Storage might be full.');
        return false;
    }
}

// ==================
// View Functions
// ==================

function setViewMode(mode) {
    state.viewMode = mode;
    elements.mainContent.className = `main-layout mode-${mode}`;
    elements.timelineSpine.style.display = mode === 'timeline' ? 'block' : 'none';

    // Update button states
    elements.viewTimeline.classList.toggle('active', mode === 'timeline');
    elements.viewGrid.classList.toggle('active', mode === 'grid');
}

function setSortMode(mode) {
    state.sortMode = mode;
    elements.sortRecent.classList.toggle('active', mode === 'recent');
    elements.sortTagCount.classList.toggle('active', mode === 'tagCount');
    render();
}

function setActiveFilter(filter) {
    state.activeFilter = filter;

    // Update button states
    const buttons = elements.filterContainer.querySelectorAll('.pill');
    buttons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    render();
}

// ==================
// Rendering
// ==================

function render() {
    renderBookmarks();
    renderFilters();
}

function renderFilters() {
    const allTags = new Set();

    // Count stats
    const counts = {
        all: state.bookmarks.length,
        favorites: 0,
        unread: 0,
        read: 0
    };

    state.bookmarks.forEach(b => {
        if (b.isFavorite) counts.favorites++;
        if (b.isRead) counts.read++; else counts.unread++;

        if (b.tags && Array.isArray(b.tags)) {
            b.tags.forEach(t => allTags.add(t));
        }
    });

    // Update static counters
    if (elements.countAll) elements.countAll.textContent = counts.all;
    if (elements.countFavorites) elements.countFavorites.textContent = counts.favorites;
    if (elements.countUnread) elements.countUnread.textContent = counts.unread;
    if (elements.countRead) elements.countRead.textContent = counts.read;

    // Update active states for static buttons
    const buttons = elements.filterContainer.querySelectorAll('.pill:not(.tag-pill)');
    buttons.forEach(btn => {
        if (btn.dataset.filter === state.activeFilter) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    // Remove old dynamic tags
    elements.filterContainer.querySelectorAll('.tag-pill').forEach(el => el.remove());

    // Append new dynamic tags
    Array.from(allTags).sort().forEach(tag => {
        // const count = state.bookmarks.filter(b => b.tags && b.tags.includes(tag)).length;
        const btn = document.createElement('button');
        btn.className = `pill tag-pill ${state.activeFilter === tag ? 'active' : ''}`;
        btn.dataset.filter = tag;
        btn.textContent = `#${tag}`;
        elements.filterContainer.appendChild(btn);
    });
}

function renderBookmarks() {
    const filtered = getFilteredBookmarks();
    const grouped = groupByMonth(filtered);

    let html = '';

    for (const [monthName, items] of Object.entries(grouped)) {
        html += `<div class="month-marker"><span class="month-label">${monthName} <span style="opacity:0.4; margin-left:6px; font-weight:600; font-size: 0.85em;">${items.length}</span></span></div>`;
        html += '<div class="items-container">';

        items.forEach(item => {
            html += renderCard(item);
        });

        html += '</div>';
    }

    if (filtered.length === 0) {
        if (state.bookmarks.length === 0) {
            // Totally empty state
            html = `
                <div class="empty-state">
                    <h3>Welcome to ChronoMark</h3>
                    <p>Paste a URL above to save your first bookmark.</p>
                    <div class="hint">
                        <strong>Missing your bookmarks?</strong><br>
                        If you have data in the file version, click <strong>Export (📥)</strong> there, 
                        then click <strong>Import (📤)</strong> here.
                    </div>
                </div>
            `;
        } else {
            // Filter empty state
            html = '<div class="empty-state"><p>No bookmarks match your search filters.</p></div>';
        }
    }

    elements.bookmarksContainer.innerHTML = html;

    // Attach card event listeners
    attachCardListeners();
}

function renderCard(item) {
    const heroStyle = getHeroStyle(item);
    const favicon = getFavicon(item.url);
    const simplifiedUrl = simplifyUrl(item.url);
    const tagsHtml = (item.tags || []).map(tag => `<span class="tag-badge">${tag}</span>`).join('');

    return `
        <article class="pro-card ${item.isRead ? 'is-read' : ''}" data-id="${item.id}">
            <div class="card-actions">
                <button class="action-btn favorite-btn">${item.isFavorite ? '⭐' : '☆'}</button>
                <button class="action-btn read-btn">${item.isRead ? '✓' : '📖'}</button>
                <button class="action-btn delete-btn">🗑️</button>
            </div>
            <a href="${item.url}" target="_blank" class="card-inner">
                <div class="card-visual-col">
                    <div class="card-thumb" style="${heroStyle}">
                        <img src="${favicon}" class="card-favicon" onerror="this.style.display='none'">
                    </div>
                </div>
                <div class="card-info-col">
                    <h3>${escapeHtml(item.title)}</h3>
                    <div class="tag-list">${tagsHtml}</div>
                    <span class="url-hint">${simplifiedUrl}</span>
                </div>
            </a>
        </article>
    `;
}

function attachCardListeners() {
    document.querySelectorAll('.pro-card').forEach(card => {
        const id = parseInt(card.dataset.id);

        card.querySelector('.favorite-btn').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(id);
        });

        card.querySelector('.read-btn').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleRead(id);
        });

        card.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            deleteItem(id);
        });
    });
}

// ==================
// Data Helpers
// ==================

function getFilteredBookmarks() {
    const term = state.searchQuery.toLowerCase();

    let filtered = state.bookmarks.filter(b => {
        // Filter logic
        let matchesFilter = true;
        if (state.activeFilter === 'favorites') {
            matchesFilter = b.isFavorite === true;
        } else if (state.activeFilter === 'unread') {
            matchesFilter = !b.isRead;
        } else if (state.activeFilter === 'read') {
            matchesFilter = b.isRead === true;
        } else if (state.activeFilter !== 'all') {
            matchesFilter = b.tags && b.tags.includes(state.activeFilter);
        }

        // Search logic
        const matchesSearch =
            b.title.toLowerCase().includes(term) ||
            b.url.toLowerCase().includes(term) ||
            (b.tags && b.tags.some(tag => tag.toLowerCase().includes(term)));

        return matchesFilter && matchesSearch;
    });

    // Sort
    if (state.sortMode === 'recent') {
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (state.sortMode === 'tagCount') {
        filtered.sort((a, b) => (b.tags?.length || 0) - (a.tags?.length || 0));
    }

    return filtered;
}

function groupByMonth(items) {
    const groups = {};
    items.forEach(item => {
        const date = new Date(item.date);
        const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });
        if (!groups[monthYear]) groups[monthYear] = [];
        groups[monthYear].push(item);
    });
    return groups;
}

// ==================
// Modal & Analyze
// ==================

async function analyzeLink() {
    const target = elements.urlInput.value.trim();
    if (!target) return;

    let validUrl = target;
    try {
        new URL(target.startsWith('http') ? target : `https://${target}`);
        validUrl = target.startsWith('http') ? target : `https://${target}`;
    } catch (e) {
        alert('Please enter a valid URL');
        return;
    }

    state.pendingUrl = validUrl;
    state.currentTags = [];
    state.fetchedImage = '';
    elements.urlInput.value = '';

    // Open modal
    openModal();
    elements.previewTitle.value = 'Fetching metadata...';

    // Fetch metadata
    try {
        let success = false;

        if (validUrl.includes('youtube.com') || validUrl.includes('youtu.be')) {
            try {
                const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(validUrl)}&format=json`);
                if (response.ok) {
                    const data = await response.json();
                    state.previewTitle = data.title || extractTitleFromUrl(validUrl);
                    state.fetchedImage = data.thumbnail_url || '';
                    success = true;
                }
            } catch (e) {
                console.warn('YouTube oEmbed failed');
            }

            if (!success) {
                try {
                    const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(validUrl)}`);
                    if (response.ok) {
                        const data = await response.json();
                        state.previewTitle = data.title || extractTitleFromUrl(validUrl);
                        state.fetchedImage = data.thumbnail_url || '';
                        success = true;
                    }
                } catch (e) { }
            }
        } else {
            try {
                const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(validUrl)}`);
                const data = await response.json();
                if (data.status === 'success') {
                    state.previewTitle = data.data.title || extractTitleFromUrl(validUrl);
                    state.fetchedImage = data.data.image?.url || data.data.logo?.url || '';
                    success = true;
                }
            } catch (e) { }

            if (!success) {
                try {
                    const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(validUrl)}`);
                    if (response.ok) {
                        const data = await response.json();
                        state.previewTitle = data.title || extractTitleFromUrl(validUrl);
                        state.fetchedImage = data.thumbnail_url || '';
                        success = true;
                    }
                } catch (e) { }
            }
        }

        if (!success) {
            state.previewTitle = extractTitleFromUrl(validUrl);
        }
    } catch (e) {
        state.previewTitle = extractTitleFromUrl(validUrl);
    }

    // Update modal
    elements.previewTitle.value = state.previewTitle;
    updateModalVisual();
    renderTagChips();
}

function openModal() {
    elements.modalOverlay.style.display = 'flex';
}

function closeModal() {
    elements.modalOverlay.style.display = 'none';
    state.pendingUrl = '';
    state.currentTags = [];
    state.previewTitle = '';
    state.fetchedImage = '';
    elements.previewTitle.value = '';
    elements.tagInput.value = '';
    renderTagChips();
}

function updateModalVisual() {
    const style = getHeroStyleObject({ url: state.pendingUrl, image: state.fetchedImage });
    Object.assign(elements.modalVisual.style, style);
}

function addTag() {
    const tag = elements.tagInput.value.trim().toLowerCase();
    if (tag && !state.currentTags.includes(tag)) {
        state.currentTags.push(tag);
        renderTagChips();
    }
    elements.tagInput.value = '';
}

function removeTag(index) {
    state.currentTags.splice(index, 1);
    renderTagChips();
}

function renderTagChips() {
    let html = '';
    state.currentTags.forEach((tag, idx) => {
        html += `<span class="chip">${tag} <b data-index="${idx}">×</b></span>`;
    });
    elements.tagChips.innerHTML = html;

    // Attach remove listeners
    elements.tagChips.querySelectorAll('b').forEach(btn => {
        btn.addEventListener('click', () => removeTag(parseInt(btn.dataset.index)));
    });
}

function saveBookmark() {
    if (!state.pendingUrl) {
        alert('URL is required');
        return;
    }

    const entry = {
        id: Date.now(),
        title: elements.previewTitle.value || extractTitleFromUrl(state.pendingUrl),
        url: state.pendingUrl,
        image: state.fetchedImage,
        tags: [...state.currentTags],
        date: new Date().toISOString(),
        isRead: false,
        isFavorite: false
    };

    state.bookmarks.unshift(entry);
    saveToStorage();
    closeModal();
    render();
    switchToSuccessMode(entry.title);
}

function switchToSuccessMode(title) {
    if (elements.navFilters) elements.navFilters.style.display = 'none';
    if (elements.mainContent) elements.mainContent.style.display = 'none';
    if (elements.successView) elements.successView.style.display = 'flex';
    if (title && elements.successMessage) {
        elements.successMessage.textContent = title;
        elements.successMessage.style.color = 'var(--text-main)';
        elements.successMessage.style.fontWeight = '600';
    }
}

function cancelCapture() {
    closeModal();
    if (elements.navFilters) elements.navFilters.style.display = 'flex';
    if (elements.mainContent) elements.mainContent.style.display = 'block';
}

function showSuccess(msg) {
    if (elements.successToast) {
        elements.successToast.textContent = msg;
        elements.successToast.style.display = 'block';
        setTimeout(() => {
            elements.successToast.style.display = 'none';
        }, 2500);
    }
}

// ==================
// Card Actions
// ==================

function toggleFavorite(id) {
    const bookmark = state.bookmarks.find(b => b.id === id);
    if (bookmark) {
        bookmark.isFavorite = !bookmark.isFavorite;
        saveToStorage();
        render();
    }
}

function toggleRead(id) {
    const bookmark = state.bookmarks.find(b => b.id === id);
    if (bookmark) {
        bookmark.isRead = !bookmark.isRead;
        saveToStorage();
        render();
    }
}

function deleteItem(id) {
    const deletedItem = state.bookmarks.find(b => b.id === id);
    if (!deletedItem) return;

    state.undoItem = { ...deletedItem };
    state.bookmarks = state.bookmarks.filter(b => b.id !== id);
    saveToStorage();
    render();

    // Show undo toast
    elements.undoToast.style.display = 'flex';

    if (state.undoTimeout) clearTimeout(state.undoTimeout);
    state.undoTimeout = setTimeout(() => {
        elements.undoToast.style.display = 'none';
        state.undoItem = null;
    }, 5000);
}

function restoreItem() {
    if (!state.undoItem) return;

    state.bookmarks.unshift(state.undoItem);
    saveToStorage();
    state.undoItem = null;
    elements.undoToast.style.display = 'none';

    if (state.undoTimeout) {
        clearTimeout(state.undoTimeout);
        state.undoTimeout = null;
    }

    render();
}

// ==================
// Utility Functions
// ==================

function extractTitleFromUrl(url) {
    try {
        const urlObj = new URL(url);

        if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
            const params = new URLSearchParams(urlObj.search);
            const videoId = params.get('v') || urlObj.pathname.split('/').pop();
            return `YouTube Video ${videoId ? '(' + videoId + ')' : ''}`;
        }

        if (urlObj.hostname.includes('vimeo.com')) return 'Vimeo Video';
        if (urlObj.hostname.includes('twitter.com') || urlObj.hostname.includes('x.com')) return 'Twitter/X Post';
        if (urlObj.hostname.includes('github.com')) {
            const parts = urlObj.pathname.split('/').filter(s => s);
            if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
        }

        const segments = urlObj.pathname.split('/').filter(s => s.length > 0);
        if (segments.length > 0) {
            const lastSegment = segments[segments.length - 1];
            return lastSegment
                .replace(/[-_]/g, ' ')
                .replace(/\.[^.]+$/, '')
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
        return urlObj.hostname.replace('www.', '');
    } catch (e) {
        return 'Untitled Link';
    }
}

function getHeroStyle(item) {
    const style = getHeroStyleObject(item);
    return Object.entries(style).map(([k, v]) => `${camelToKebab(k)}: ${v}`).join('; ');
}

function getHeroStyleObject(item) {
    if (!item) return { backgroundColor: '#1e293b' };

    const url = typeof item === 'string' ? item : item.url;
    const img = typeof item === 'object' ? item.image : '';

    if (img) return { backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center' };

    if (url?.includes('youtube.com') || url?.includes('youtu.be')) {
        const id = url.match(/(?:v=|be\/|embed\/)([\w-]{11})/)?.[1];
        if (id) return { backgroundImage: `url(https://img.youtube.com/vi/${id}/mqdefault.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' };
    }

    if (url?.includes('vimeo.com')) {
        const id = url.match(/vimeo\.com\/(\d+)/)?.[1];
        if (id) return { backgroundImage: `url(https://vumbnail.com/${id}.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' };
    }

    return { background: 'linear-gradient(135deg, #1e293b, #0f172a)' };
}

function getFavicon(url) {
    try {
        return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
    } catch (e) {
        return '';
    }
}

function simplifyUrl(url) {
    try {
        return new URL(url).hostname.replace('www.', '');
    } catch (e) {
        return url;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function camelToKebab(str) {
    return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

// ==================
// Import / Export
// ==================

function exportData() {
    const data = JSON.stringify(state.bookmarks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronomark-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (!Array.isArray(imported)) {
                throw new Error('Invalid format');
            }

            const validBookmarks = imported.filter(b =>
                b && typeof b === 'object' && b.url && b.title
            );

            if (validBookmarks.length === 0) {
                alert('No valid bookmarks found in file');
                return;
            }

            const shouldMerge = confirm(
                `Found ${validBookmarks.length} bookmarks. Merge with existing (OK) or replace all (Cancel)?`
            );

            if (shouldMerge) {
                const existingUrls = new Set(state.bookmarks.map(b => b.url));
                const newBookmarks = validBookmarks.filter(b => !existingUrls.has(b.url));
                state.bookmarks = [...state.bookmarks, ...newBookmarks];
            } else {
                state.bookmarks = validBookmarks;
            }

            saveToStorage();
            render();
            alert(`Successfully imported ${validBookmarks.length} bookmarks`);
        } catch (e) {
            console.error('Import failed:', e);
            alert('Failed to import bookmarks. Please check the file format.');
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
}

function openFullscreen() {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.create({ url: 'index.html' });
        window.close(); // Close the popup
    } else {
        window.open('index.html', '_blank');
    }
}