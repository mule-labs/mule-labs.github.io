class MuleLabsApp {
    constructor() {
        this.labs = [];
        this.filteredLabs = [];
        this.filters = {
            search: '',
            category: 'all',
            difficulty: 'all',
            duration: 'all'
        };
        this.init();
    }

    async init() {
        await this.loadLabs();
        this.setupEventListeners();
        this.renderContent();
        this.setupFilters();
    }

    async loadLabs() {
        try {
            const response = await fetch('./data/labs.json');
            const data = await response.json();
            this.labs = data.labs;
            this.filteredLabs = [...this.labs];
        this.filters.type = 'all'; // Add type filter
        } catch (error) {
            console.error('Failed to load labs:', error);
        }
    }

    setupEventListeners() {
        const searchInput = document.getElementById('searchInput');
        const difficultyFilter = document.getElementById('difficultyFilter');
        const durationFilter = document.getElementById('durationFilter');
        const typeFilter = document.getElementById('typeFilter');

        searchInput?.addEventListener('input', (e) => {
            this.filters.search = e.target.value.toLowerCase();
            this.handleSearch();
        });

        difficultyFilter?.addEventListener('change', (e) => {
            this.filters.difficulty = e.target.value;
            this.applyFilters();
        });

        durationFilter?.addEventListener('change', (e) => {
            this.filters.duration = e.target.value;
            this.applyFilters();
        });

        typeFilter?.addEventListener('change', (e) => {
            this.filters.type = e.target.value;
            this.applyFilters();
        });
    }

    applyFilters() {
        this.filteredLabs = this.labs.filter(lab => {
            const matchesSearch = this.filters.search === '' || 
                lab.title.toLowerCase().includes(this.filters.search) ||
                lab.description.toLowerCase().includes(this.filters.search) ||
                lab.tags.some(tag => tag.toLowerCase().includes(this.filters.search));

            const matchesCategory = this.filters.category === 'all' || lab.category === this.filters.category;
            const matchesDifficulty = this.filters.difficulty === 'all' || lab.difficulty === this.filters.difficulty;
            const matchesDuration = this.filters.duration === 'all' || this.matchesDurationFilter(lab.duration);
            const matchesType = this.filters.type === 'all' || true; // For now, all labs are hands-on

            return matchesSearch && matchesCategory && matchesDifficulty && matchesDuration && matchesType;
        });

        if (this.filters.search !== '') {
            this.renderSearchResults();
        } else {
            this.renderContent();
        }
    }

    matchesDurationFilter(duration) {
        switch (this.filters.duration) {
            case 'short': return duration <= 20;
            case 'medium': return duration > 20 && duration <= 45;
            case 'long': return duration > 45;
            default: return true;
        }
    }

    setupFilters() {
        // Filters are now in HTML, just need to ensure event listeners are attached
        this.setupEventListeners();
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    renderContent() {
        this.renderFeatured();
        this.renderWorkshops();
        this.renderQuickContent();
        this.hideSearchResults();
    }

    renderFeatured() {
        const container = document.getElementById('featuredContent');
        if (!container) return;
        
        const featured = this.labs.filter(lab => lab.featured);
        container.innerHTML = featured.map(lab => this.createLabCard(lab, true)).join('');
    }

    renderWorkshops() {
        const container = document.getElementById('workshopsContent');
        if (!container) return;
        
        const workshops = this.labs.filter(lab => 
            (lab.category === 'workshop' || lab.category === 'architecture' || lab.category === 'accelerator') 
            && !lab.featured
        ).slice(0, 4);
        container.innerHTML = workshops.map(lab => this.createLabCard(lab)).join('');
    }

    renderQuickContent() {
        const container = document.getElementById('quickContent');
        if (!container) return;
        
        const quick = this.labs.filter(lab => 
            (lab.category === 'poc' || lab.category === 'ai' || lab.duration <= 20)
            && !lab.featured
        ).slice(0, 4);
        container.innerHTML = quick.map(lab => this.createLabCard(lab)).join('');
    }

    handleSearch() {
        if (this.filters.search.length > 0) {
            this.applyFilters();
        } else {
            this.renderContent();
        }
    }

    renderSearchResults() {
        const searchSection = document.getElementById('searchResults');
        const searchContent = document.getElementById('searchContent');
        const searchCount = document.getElementById('searchResultsCount');
        
        if (!searchSection || !searchContent) return;

        if (this.filteredLabs.length === 0) {
            searchContent.innerHTML = `
                <div class="no-results">
                    <h3>No results found</h3>
                    <p>Try adjusting your search terms or filters</p>
                </div>
            `;
        } else {
            searchContent.innerHTML = this.filteredLabs.map(lab => this.createLabCard(lab)).join('');
        }
        
        if (searchCount) {
            searchCount.textContent = `Found ${this.filteredLabs.length} result${this.filteredLabs.length !== 1 ? 's' : ''}`;
        }
        
        searchSection.style.display = 'block';
        // Hide other sections when showing search results
        document.querySelectorAll('.section:not(#searchResults)').forEach(section => {
            if (section.id !== 'searchResults') {
                section.style.display = 'none';
            }
        });
    }

    hideSearchResults() {
        const searchSection = document.getElementById('searchResults');
        if (searchSection) {
            searchSection.style.display = 'none';
        }
        // Show other sections
        document.querySelectorAll('.section:not(#searchResults)').forEach(section => {
            section.style.display = 'block';
        });
    }

    createLabCard(lab, isFeatured = false) {
        const cardClass = isFeatured ? 'featured' : '';
        const difficultyColor = this.getDifficultyColor(lab.difficulty);
        const linkUrl = (lab.category === 'workshop' || lab.category === 'architecture' || lab.category === 'accelerator') 
                        ? `./workshop/${lab.id}.html` 
                        : `./labs/${lab.id}/`;

        return `
            <div class="card ${cardClass}" onclick="window.muleLabsApp.openLab('${lab.id}')">
                <div class="card-content">
                    <div class="card-main">
                        <span class="tag">${this.capitalizeFirst(lab.category)}</span>
                        <div class="content-info">
                            <h2>${lab.title}</h2>
                            <p>${lab.description}</p>
                        </div>
                        ${isFeatured ? `<a href="${linkUrl}" class="btn" onclick="event.stopPropagation(); window.trackLabStart('${lab.id}', '${lab.title}');">Start ${lab.category === 'workshop' || lab.category === 'architecture' || lab.category === 'accelerator' ? 'Workshop' : 'Laboratory'}</a>` : ''}
                    </div>
                    <div class="meta">
                        <span>⏱ ${lab.duration} Min${lab.duration !== 1 ? 's' : ''}</span>
                        <span style="color: ${difficultyColor}">🎯 ${this.capitalizeFirst(lab.difficulty)}</span>
                        <span class="content-type">${this.getContentTypeIcon(lab)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    getCardClass(lab) {
        if (lab.featured) return 'large';
        if (lab.duration > 45) return 'wide';
        if (lab.category === 'architecture') return 'tall';
        return '';
    }

    getDifficultyColor(difficulty) {
        const colors = {
            'beginner': '#22c55e',
            'intermediate': '#f59e0b', 
            'advanced': '#ef4444'
        };
        return colors[difficulty] || '#6b7280';
    }

    getContentTypeIcon(lab) {
        const icons = {
            'workshop': '🛠️ Workshop',
            'architecture': '🏗️ Architecture',
            'accelerator': '🚀 Accelerator',
            'ai': '🤖 AI Lab',
            'poc': '⚡ Quick POC'
        };
        return icons[lab.category] || '📚 Tutorial';
    }

    openLab(labId) {
        const lab = this.labs.find(l => l.id === labId);
        if (lab && window.trackLabView) {
            window.trackLabView(labId, lab.title);
        }
        
        // Route to appropriate page type
        if (lab.category === 'workshop' || lab.category === 'architecture' || lab.category === 'accelerator') {
            // Workshop pages use dedicated HTML files
            window.location.href = `./workshop/${labId}.html`;
        } else {
            // Lab pages use the interactive codelab viewer
            window.location.href = `./labs/${labId}/`;
        }
    }
}

// Progress tracking utilities
class ProgressTracker {
    static getProgress(labId) {
        const progress = localStorage.getItem(`lab_progress_${labId}`);
        return progress ? JSON.parse(progress) : { currentStep: 0, completed: false, startTime: null };
    }

    static saveProgress(labId, stepIndex, completed = false) {
        const progress = this.getProgress(labId);
        progress.currentStep = stepIndex;
        progress.completed = completed;
        if (!progress.startTime) {
            progress.startTime = new Date().toISOString();
        }
        localStorage.setItem(`lab_progress_${labId}`, JSON.stringify(progress));
    }

    static resetProgress(labId) {
        localStorage.removeItem(`lab_progress_${labId}`);
    }

    static getAllProgress() {
        const progress = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('lab_progress_')) {
                const labId = key.replace('lab_progress_', '');
                progress[labId] = this.getProgress(labId);
            }
        }
        return progress;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.muleLabsApp = new MuleLabsApp();
    window.ProgressTracker = ProgressTracker;
});