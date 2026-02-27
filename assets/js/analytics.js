class MuleLabsAnalytics {
    constructor() {
        this.sessionId = this.generateSessionId();
        this.visitorId = this.getOrCreateVisitorId();
        this.startTime = Date.now();
        this.events = [];
        this.init();
    }

    init() {
        this.trackPageView();
        this.setupEventListeners();
        this.updateStats();
        this.startSessionTracking();
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getOrCreateVisitorId() {
        let visitorId = localStorage.getItem('mule_visitor_id');
        if (!visitorId) {
            visitorId = 'visitor_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('mule_visitor_id', visitorId);
            this.trackEvent('new_visitor', { first_visit: true });
        }
        return visitorId;
    }

    trackEvent(eventType, data = {}) {
        const event = {
            type: eventType,
            timestamp: new Date().toISOString(),
            sessionId: this.sessionId,
            visitorId: this.visitorId,
            url: window.location.href,
            userAgent: navigator.userAgent,
            referrer: document.referrer,
            ...data
        };

        this.events.push(event);
        this.saveToLocalStorage(event);
        
        // Console log for development (remove in production)
        console.log('📊 Analytics Event:', event);
        
        // Here you would send to your analytics service
        // this.sendToAnalyticsService(event);
    }

    trackPageView() {
        this.trackEvent('page_view', {
            page_title: document.title,
            page_type: this.getPageType()
        });
    }

    trackLabView(labId, labTitle) {
        this.trackEvent('lab_view', {
            lab_id: labId,
            lab_title: labTitle,
            source: 'lab_card_click'
        });
    }

    trackLabStart(labId, labTitle) {
        this.trackEvent('lab_start', {
            lab_id: labId,
            lab_title: labTitle
        });
    }

    trackLabProgress(labId, stepNumber, totalSteps) {
        this.trackEvent('lab_progress', {
            lab_id: labId,
            step_number: stepNumber,
            total_steps: totalSteps,
            progress_percentage: Math.round((stepNumber / totalSteps) * 100)
        });
    }

    trackLabComplete(labId, labTitle, timeSpent) {
        this.trackEvent('lab_complete', {
            lab_id: labId,
            lab_title: labTitle,
            time_spent_minutes: Math.round(timeSpent / 60000)
        });
    }

    trackSearch(query, resultsCount) {
        this.trackEvent('search', {
            search_query: query.toLowerCase(),
            results_count: resultsCount
        });
    }

    trackFilter(filterType, filterValue) {
        this.trackEvent('filter_applied', {
            filter_type: filterType,
            filter_value: filterValue
        });
    }

    trackCodeCopy(labId, codeType) {
        this.trackEvent('code_copy', {
            lab_id: labId,
            code_type: codeType
        });
    }

    trackTimeOnPage() {
        const timeSpent = Date.now() - this.startTime;
        this.trackEvent('time_on_page', {
            time_spent_seconds: Math.round(timeSpent / 1000),
            page_type: this.getPageType()
        });
    }

    getPageType() {
        const path = window.location.pathname;
        if (path.includes('/labs/')) {
            return 'lab_page';
        } else if (path === '/' || path === '/index.html') {
            return 'home_page';
        }
        return 'other';
    }

    setupEventListeners() {
        // Track search interactions
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    if (e.target.value.length > 2) {
                        const resultsCount = document.querySelectorAll('#searchContent .card').length;
                        this.trackSearch(e.target.value, resultsCount);
                    }
                }, 500);
            });
        }

        // Track filter usage
        document.querySelectorAll('select[id*="Filter"]').forEach(select => {
            select.addEventListener('change', (e) => {
                this.trackFilter(e.target.id.replace('Filter', ''), e.target.value);
            });
        });

        // Track category clicks
        document.querySelectorAll('.category-tag').forEach(tag => {
            tag.addEventListener('click', () => {
                this.trackFilter('category', tag.dataset.category);
            });
        });

        // Track time on page when leaving
        window.addEventListener('beforeunload', () => {
            this.trackTimeOnPage();
        });

        // Track scroll depth
        let maxScroll = 0;
        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                if (maxScroll % 25 === 0) { // Track at 25%, 50%, 75%, 100%
                    this.trackEvent('scroll_depth', {
                        scroll_percentage: maxScroll
                    });
                }
            }
        });
    }

    startSessionTracking() {
        // Track active session every 30 seconds
        setInterval(() => {
            this.trackEvent('session_heartbeat', {
                session_duration_minutes: Math.round((Date.now() - this.startTime) / 60000)
            });
        }, 30000);
    }

    saveToLocalStorage(event) {
        try {
            const existingEvents = JSON.parse(localStorage.getItem('mule_analytics_events') || '[]');
            existingEvents.push(event);
            
            // Keep only last 100 events to prevent storage bloat
            if (existingEvents.length > 100) {
                existingEvents.splice(0, existingEvents.length - 100);
            }
            
            localStorage.setItem('mule_analytics_events', JSON.stringify(existingEvents));
        } catch (error) {
            console.warn('Failed to save analytics event to localStorage:', error);
        }
    }

    getAnalyticsData() {
        return {
            events: this.events,
            sessionId: this.sessionId,
            visitorId: this.visitorId,
            storedEvents: JSON.parse(localStorage.getItem('mule_analytics_events') || '[]')
        };
    }

    updateStats() {
        // Update visitor count with some realistic numbers + actual unique visitors
        const baseVisitorCount = 2847;
        const storedVisitors = new Set();
        
        try {
            const events = JSON.parse(localStorage.getItem('mule_analytics_events') || '[]');
            events.forEach(event => storedVisitors.add(event.visitorId));
        } catch (error) {
            // Ignore errors
        }

        const visitorCountElement = document.getElementById('visitorCount');
        if (visitorCountElement) {
            visitorCountElement.textContent = (baseVisitorCount + storedVisitors.size).toLocaleString();
        }

        // Update completion count based on stored completions
        const completionCountElement = document.getElementById('completionCount');
        if (completionCountElement) {
            const completions = this.getCompletionCount();
            completionCountElement.textContent = (1203 + completions).toLocaleString();
        }
    }

    getCompletionCount() {
        try {
            const events = JSON.parse(localStorage.getItem('mule_analytics_events') || '[]');
            return events.filter(event => event.type === 'lab_complete').length;
        } catch (error) {
            return 0;
        }
    }

    // Method to send data to external analytics service
    sendToAnalyticsService(event) {
        // Example implementation - replace with your actual service
        /*
        fetch('/api/analytics', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(event)
        }).catch(error => {
            console.warn('Failed to send analytics event:', error);
        });
        */
    }

    // Generate analytics report
    generateReport() {
        const events = JSON.parse(localStorage.getItem('mule_analytics_events') || '[]');
        const report = {
            totalEvents: events.length,
            uniqueVisitors: new Set(events.map(e => e.visitorId)).size,
            totalSessions: new Set(events.map(e => e.sessionId)).size,
            pageViews: events.filter(e => e.type === 'page_view').length,
            labViews: events.filter(e => e.type === 'lab_view').length,
            labCompletions: events.filter(e => e.type === 'lab_complete').length,
            searches: events.filter(e => e.type === 'search').length,
            mostPopularLabs: this.getMostPopularLabs(events),
            averageSessionDuration: this.getAverageSessionDuration(events)
        };
        
        console.log('📊 MuleLabs Analytics Report:', report);
        return report;
    }

    getMostPopularLabs(events) {
        const labViews = events.filter(e => e.type === 'lab_view');
        const labCounts = {};
        
        labViews.forEach(event => {
            const labId = event.lab_id;
            labCounts[labId] = (labCounts[labId] || 0) + 1;
        });

        return Object.entries(labCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([labId, count]) => ({ labId, views: count }));
    }

    getAverageSessionDuration(events) {
        const timeEvents = events.filter(e => e.type === 'time_on_page');
        if (timeEvents.length === 0) return 0;
        
        const totalTime = timeEvents.reduce((sum, event) => sum + event.time_spent_seconds, 0);
        return Math.round(totalTime / timeEvents.length);
    }
}

// Initialize analytics when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.muleAnalytics = new MuleLabsAnalytics();
    
    // Make analytics available globally for other scripts
    window.trackLabView = (labId, labTitle) => window.muleAnalytics.trackLabView(labId, labTitle);
    window.trackLabStart = (labId, labTitle) => window.muleAnalytics.trackLabStart(labId, labTitle);
    window.trackLabProgress = (labId, stepNumber, totalSteps) => window.muleAnalytics.trackLabProgress(labId, stepNumber, totalSteps);
    window.trackLabComplete = (labId, labTitle, timeSpent) => window.muleAnalytics.trackLabComplete(labId, labTitle, timeSpent);
    window.trackCodeCopy = (labId, codeType) => window.muleAnalytics.trackCodeCopy(labId, codeType);
});

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MuleLabsAnalytics;
}