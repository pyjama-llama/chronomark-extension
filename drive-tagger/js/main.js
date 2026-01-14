// DriveTagger - Main Application
// ==============================

// State
const state = {
    files: [],
    filteredFiles: [],
    searchQuery: '',
    activeFilter: 'all',
    activeTagFilter: null,
    viewMode: 'timeline',
    isLoading: false,
    currentFile: null
};

// DOM Elements
const elements = {};

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    cacheElements();
    attachEventListeners();

    // Initialize Google Drive API
    try {
        await DriveAPI.init();
    } catch (error) {
        console.error('Failed to initialize Drive API:', error);
        alert('Failed to connect to Google Drive. Please check your API credentials in js/config.js');
    }
});

// Cache DOM elements
function cacheElements() {
    elements.signInScreen = document.getElementById('signInScreen');
    elements.mainApp = document.getElementById('mainApp');
    elements.signInBtn = document.getElementById('signInBtn');
    elements.signOutBtn = document.getElementById('signOutBtn');
    elements.userEmail = document.getElementById('userEmail');
    elements.searchInput = document.getElementById('searchInput');
    elements.filesContainer = document.getElementById('filesContainer');
    elements.loadingState = document.getElementById('loadingState');
    elements.emptyState = document.getElementById('emptyState');
    elements.tagModal = document.getElementById('tagModal');
    elements.modalFileName = document.getElementById('modalFileName');
    elements.modalVisual = document.getElementById('modalVisual');
    elements.tagInput = document.getElementById('tagInput');
    elements.tagChips = document.getElementById('tagChips');
    elements.closeModalBtn = document.getElementById('closeModalBtn');
    elements.saveTagsBtn = document.getElementById('saveTagsBtn');
    elements.successToast = document.getElementById('successToast');
    elements.tagFilters = document.getElementById('tagFilters');
    elements.refreshBtn = document.getElementById('refreshBtn');
    elements.exportBtn = document.getElementById('exportBtn');
    elements.importInput = document.getElementById('importInput');
    elements.countAll = document.getElementById('countAll');
    elements.countFavorites = document.getElementById('countFavorites');
}

// Attach event listeners
function attachEventListeners() {
    // Auth
    elements.signInBtn.addEventListener('click', () => DriveAPI.signIn());
    elements.signOutBtn.addEventListener('click', () => DriveAPI.signOut());

    // Drive events
    window.addEventListener('drive-signed-in', handleSignedIn);
    window.addEventListener('drive-signed-out', handleSignedOut);

    // Search
    elements.searchInput.addEventListener('input', handleSearch);

    // View mode
    document.querySelectorAll('[data-view]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setViewMode(e.target.dataset.view);
        });
    });

    // Filters
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setFilter(e.target.dataset.filter);
        });
    });

    // Modal
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.tagModal.addEventListener('click', (e) => {
        if (e.target === elements.tagModal) closeModal();
    });

    // Tag input
    elements.tagInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
        }
    });

    elements.saveTagsBtn.addEventListener('click', saveTags);

    // Tools
    elements.refreshBtn.addEventListener('click', loadFiles);
    elements.exportBtn.addEventListener('click', () => TagStorage.exportTags());
    elements.importInput.addEventListener('change', async (e) => {
        if (e.target.files[0]) {
            try {
                const count = await TagStorage.importTags(e.target.files[0]);
                showSuccess(`Imported tags for ${count} files!`);
                renderTagFilters();
                render();
            } catch (error) {
                alert('Failed to import tags. Please check the file format.');
            }
        }
    });

    // Storage events
    window.addEventListener('tags-updated', () => {
        renderTagFilters();
        render();
    });
}

// Handle signed in
async function handleSignedIn() {
    elements.signInScreen.style.display = 'none';
    elements.mainApp.style.display = 'block';

    const user = gapi.auth2.getAuthInstance().currentUser.get();
    const profile = user.getBasicProfile();
    elements.userEmail.textContent = profile.getEmail();

    await loadFiles();
}

// Handle signed out
function handleSignedOut() {
    elements.signInScreen.style.display = 'flex';
    elements.mainApp.style.display = 'none';
    state.files = [];
    state.filteredFiles = [];
}

// Load files from Drive
async function loadFiles() {
    state.isLoading = true;
    elements.loadingState.style.display = 'flex';
    elements.filesContainer.innerHTML = '';

    try {
        const response = await DriveAPI.listFiles();
        state.files = response.files || [];

        // Filter out folders for now (optional)
        state.files = state.files.filter(f => f.mimeType !== 'application/vnd.google-apps.folder');

        renderTagFilters();
        filterAndRender();
    } catch (error) {
        console.error('Failed to load files:', error);
        alert('Failed to load files from Drive. Please try again.');
    } finally {
        state.isLoading = false;
        elements.loadingState.style.display = 'none';
    }
}

// Handle search
function handleSearch(e) {
    state.searchQuery = e.target.value.toLowerCase();
    filterAndRender();
}

// Set view mode
function setViewMode(mode) {
    state.viewMode = mode;

    // Update buttons
    document.querySelectorAll('[data-view]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === mode);
    });

    // Update layout
    const main = document.getElementById('mainContent');
    main.className = mode === 'timeline' ? 'main-layout mode-timeline' : 'main-layout mode-grid';

    render();
}

// Set filter
function setFilter(filter) {
    state.activeFilter = filter;
    state.activeTagFilter = null;

    // Update buttons
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    document.querySelectorAll('[data-tag]').forEach(btn => {
        btn.classList.remove('active');
    });

    filterAndRender();
}

// Set tag filter
function setTagFilter(tag) {
    state.activeTagFilter = tag;
    state.activeFilter = null;

    // Update buttons
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.classList.remove('active');
    });

    document.querySelectorAll('[data-tag]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tag === tag);
    });

    filterAndRender();
}

// Filter and render
function filterAndRender() {
    let filtered = [...state.files];

    // Search filter
    if (state.searchQuery) {
        filtered = filtered.filter(file =>
            file.name.toLowerCase().includes(state.searchQuery)
        );
    }

    // Status filter
    if (state.activeFilter === 'favorites') {
        const favFiles = TagStorage.getFavoriteFiles();
        filtered = filtered.filter(file => favFiles.includes(file.id));
    }

    // Tag filter
    if (state.activeTagFilter) {
        const taggedFiles = TagStorage.getFilesWithTag(state.activeTagFilter);
        filtered = filtered.filter(file => taggedFiles.includes(file.id));
    }

    state.filteredFiles = filtered;
    updateCounts();
    render();
}

// Update counts
function updateCounts() {
    elements.countAll.textContent = state.files.length;
    elements.countFavorites.textContent = TagStorage.getFavoriteFiles().length;
}

// Render tag filters
function renderTagFilters() {
    const tags = TagStorage.getAllUniqueTagss();
    const stats = TagStorage.getTagStats();

    elements.tagFilters.innerHTML = tags.map(tag => `
        <button class="pill tag-pill" data-tag="${escapeHtml(tag)}">
            ${escapeHtml(tag)} (${stats[tag] || 0})
        </button>
    `).join('');

    // Attach listeners
    document.querySelectorAll('[data-tag]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setTagFilter(e.target.dataset.tag);
        });
    });
}

// Render files
function render() {
    if (state.filteredFiles.length === 0) {
        elements.filesContainer.innerHTML = '';
        elements.emptyState.style.display = 'block';
        return;
    }

    elements.emptyState.style.display = 'none';

    if (state.viewMode === 'timeline') {
        renderTimeline();
    } else {
        renderGrid();
    }
}

// Render timeline view
function renderTimeline() {
    // Group by month
    const grouped = groupByMonth(state.filteredFiles);

    elements.filesContainer.innerHTML = Object.keys(grouped)
        .sort((a, b) => new Date(b) - new Date(a))
        .map(month => `
            <div class="month-marker">
                <div class="month-label">${month}</div>
                ${grouped[month].map(renderFileCard).join('')}
            </div>
        `).join('');

    attachCardListeners();
}

// Render grid view
function renderGrid() {
    elements.filesContainer.innerHTML = `
        <div class="grid-layout">
            ${state.filteredFiles.map(renderFileCard).join('')}
        </div>
    `;

    attachCardListeners();
}

// Render file card
function renderFileCard(file) {
    const fileData = TagStorage.getFileTags(file.id);
    const thumbnailUrl = DriveAPI.getThumbnailUrl(file);
    const category = DriveAPI.getFileCategory(file.mimeType);

    return `
        <div class="item-wrapper">
            <div class="spine-dot"></div>
            <div class="pro-card ${fileData.isFavorite ? 'is-favorite' : ''}" data-file-id="${file.id}">
                <div class="card-inner">
                    <div class="card-thumb" style="background-image: url('${thumbnailUrl}')">
                        ${!thumbnailUrl ? `<div class="file-icon">${getCategoryIcon(category)}</div>` : ''}
                    </div>
                    <div class="card-info-col">
                        <h3>${escapeHtml(file.name)}</h3>
                        <div class="card-meta">
                            <span>${formatDate(file.modifiedTime)}</span>
                            <span>•</span>
                            <span>${DriveAPI.formatFileSize(file.size)}</span>
                        </div>
                        ${fileData.tags.length > 0 ? `
                            <div class="card-tags">
                                ${fileData.tags.map(tag => `<span class="tag-badge">${escapeHtml(tag)}</span>`).join('')}
                            </div>
                        ` : ''}
                        <div class="card-actions">
                            <button class="action-btn favorite-btn ${fileData.isFavorite ? 'active' : ''}" data-file-id="${file.id}">
                                ${fileData.isFavorite ? '⭐' : '☆'}
                            </button>
                            <button class="action-btn tag-btn" data-file-id="${file.id}">
                                🏷️ Tag
                            </button>
                            <a href="${file.webViewLink}" target="_blank" class="action-btn open-btn">
                                Open →
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Attach card listeners
function attachCardListeners() {
    // Favorite buttons
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const fileId = btn.dataset.fileId;
            TagStorage.toggleFavorite(fileId);
            filterAndRender();
        });
    });

    // Tag buttons
    document.querySelectorAll('.tag-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const fileId = btn.dataset.fileId;
            openTagModal(fileId);
        });
    });
}

// Open tag modal
function openTagModal(fileId) {
    state.currentFile = state.files.find(f => f.id === fileId);
    if (!state.currentFile) return;

    const fileData = TagStorage.getFileTags(fileId);

    elements.modalFileName.textContent = state.currentFile.name;

    // Set preview
    const thumbnailUrl = DriveAPI.getThumbnailUrl(state.currentFile);
    if (thumbnailUrl) {
        elements.modalVisual.style.backgroundImage = `url('${thumbnailUrl}')`;
    } else {
        elements.modalVisual.style.backgroundImage = 'none';
        elements.modalVisual.innerHTML = `<div class="file-icon-large">${getCategoryIcon(DriveAPI.getFileCategory(state.currentFile.mimeType))}</div>`;
    }

    // Render existing tags
    renderModalTags(fileData.tags);

    elements.tagModal.style.display = 'flex';
}

// Close modal
function closeModal() {
    elements.tagModal.style.display = 'none';
    state.currentFile = null;
    elements.tagInput.value = '';
}

// Render modal tags
function renderModalTags(tags) {
    elements.tagChips.innerHTML = tags.map((tag, i) => `
        <div class="chip">
            ${escapeHtml(tag)}
            <b data-index="${i}">×</b>
        </div>
    `).join('');

    // Attach remove listeners
    elements.tagChips.querySelectorAll('b').forEach(btn => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.dataset.index);
            removeTag(index);
        });
    });
}

// Add tag
function addTag() {
    const tag = elements.tagInput.value.trim().toLowerCase();
    if (!tag) return;

    const fileData = TagStorage.getFileTags(state.currentFile.id);
    if (fileData.tags.includes(tag)) {
        elements.tagInput.value = '';
        return;
    }

    fileData.tags.push(tag);
    renderModalTags(fileData.tags);
    elements.tagInput.value = '';
}

// Remove tag
function removeTag(index) {
    const fileData = TagStorage.getFileTags(state.currentFile.id);
    fileData.tags.splice(index, 1);
    renderModalTags(fileData.tags);
}

// Save tags
function saveTags() {
    const fileData = TagStorage.getFileTags(state.currentFile.id);
    TagStorage.saveFileTags(state.currentFile.id, fileData);
    closeModal();
    showSuccess('Tags saved!');
}

// Show success toast
function showSuccess(message) {
    elements.successToast.textContent = message;
    elements.successToast.style.display = 'block';
    setTimeout(() => {
        elements.successToast.style.display = 'none';
    }, 2000);
}

// ==================
// Helper Functions
// ==================

function groupByMonth(files) {
    const grouped = {};
    files.forEach(file => {
        const date = new Date(file.modifiedTime);
        const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        if (!grouped[monthKey]) grouped[monthKey] = [];
        grouped[monthKey].push(file);
    });
    return grouped;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getCategoryIcon(category) {
    const icons = {
        image: '🖼️',
        video: '🎥',
        pdf: '📄',
        document: '📝',
        spreadsheet: '📊',
        presentation: '📽️',
        folder: '📁',
        file: '📎'
    };
    return icons[category] || icons.file;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
