// Tag Storage (LocalStorage)
// ===========================

const TagStorage = {
    STORAGE_KEY: 'drivetagger_tags',

    // Get all tags for all files
    getAllTags() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    },

    // Get tags for a specific file
    getFileTags(fileId) {
        const allTags = this.getAllTags();
        return allTags[fileId] || {
            tags: [],
            isFavorite: false,
            isArchived: false,
            notes: '',
            lastModified: null
        };
    },

    // Save tags for a file
    saveFileTags(fileId, data) {
        const allTags = this.getAllTags();
        allTags[fileId] = {
            ...data,
            lastModified: new Date().toISOString()
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allTags));

        // Dispatch event for UI updates
        window.dispatchEvent(new CustomEvent('tags-updated', {
            detail: { fileId, data }
        }));
    },

    // Add a tag to a file
    addTag(fileId, tag) {
        const fileData = this.getFileTags(fileId);
        if (!fileData.tags.includes(tag)) {
            fileData.tags.push(tag);
            this.saveFileTags(fileId, fileData);
        }
    },

    // Remove a tag from a file
    removeTag(fileId, tag) {
        const fileData = this.getFileTags(fileId);
        fileData.tags = fileData.tags.filter(t => t !== tag);
        this.saveFileTags(fileId, fileData);
    },

    // Toggle favorite
    toggleFavorite(fileId) {
        const fileData = this.getFileTags(fileId);
        fileData.isFavorite = !fileData.isFavorite;
        this.saveFileTags(fileId, fileData);
    },

    // Toggle archive
    toggleArchive(fileId) {
        const fileData = this.getFileTags(fileId);
        fileData.isArchived = !fileData.isArchived;
        this.saveFileTags(fileId, fileData);
    },

    // Get all unique tags across all files
    getAllUniqueTagss() {
        const allTags = this.getAllTags();
        const tagSet = new Set();
        Object.values(allTags).forEach(fileData => {
            fileData.tags.forEach(tag => tagSet.add(tag));
        });
        return Array.from(tagSet).sort();
    },

    // Get tag statistics
    getTagStats() {
        const allTags = this.getAllTags();
        const stats = {};

        Object.values(allTags).forEach(fileData => {
            fileData.tags.forEach(tag => {
                stats[tag] = (stats[tag] || 0) + 1;
            });
        });

        return stats;
    },

    // Get files with specific tag
    getFilesWithTag(tag) {
        const allTags = this.getAllTags();
        return Object.keys(allTags).filter(fileId => {
            return allTags[fileId].tags.includes(tag);
        });
    },

    // Get favorite files
    getFavoriteFiles() {
        const allTags = this.getAllTags();
        return Object.keys(allTags).filter(fileId => {
            return allTags[fileId].isFavorite;
        });
    },

    // Export all tags as JSON
    exportTags() {
        const allTags = this.getAllTags();
        const dataStr = JSON.stringify(allTags, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

        const exportName = `drivetagger_backup_${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportName);
        linkElement.click();
    },

    // Import tags from JSON
    async importTags(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target.result);

                    // Merge with existing tags (imported tags take precedence)
                    const existingTags = this.getAllTags();
                    const mergedTags = { ...existingTags, ...importedData };

                    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(mergedTags));
                    window.dispatchEvent(new CustomEvent('tags-imported'));
                    resolve(Object.keys(importedData).length);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    },

    // Clear all tags (use with caution!)
    clearAllTags() {
        if (confirm('Are you sure you want to delete ALL tags? This cannot be undone!')) {
            localStorage.removeItem(this.STORAGE_KEY);
            window.dispatchEvent(new CustomEvent('tags-cleared'));
        }
    }
};
