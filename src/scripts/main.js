// UP Platform - Main JavaScript File
class UPPlatform {
    constructor() {
        this.currentSection = 'dashboard';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupQuickLinks();
        this.setupInteractiveElements();
        this.loadInitialData();
    }

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.getAttribute('data-section');
                this.switchSection(section);
            });
        });
    }

    setupQuickLinks() {
        const quickLinks = document.querySelectorAll('.quick-link');
        quickLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const target = e.currentTarget.getAttribute('data-target');
                this.switchSection(target);
            });
        });
    }

    switchSection(sectionName) {
        // Update navigation active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        document.getElementById(sectionName).classList.add('active');

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(section) {
        switch(section) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'hr':
                this.loadHRData();
                break;
            case 'timetracking':
                this.loadTimeTrackingData();
                break;
            case 'projects':
                this.loadProjectsData();
                break;
            case 'files':
                this.loadFilesData();
                break;
        }
    }

    loadInitialData() {
        // Simulate loading dashboard data
        this.updateStats();
        this.updateRecentActivity();
    }

    loadDashboardData() {
        this.updateStats();
        this.updateRecentActivity();
    }

    updateStats() {
        // Simulate real-time stats updates
        const stats = [
            { selector: '.stat-item:nth-child(1) .stat-number', value: Math.floor(Math.random() * 50) + 20 },
            { selector: '.stat-item:nth-child(2) .stat-number', value: Math.floor(Math.random() * 30) + 10 },
            { selector: '.stat-item:nth-child(3) .stat-number', value: Math.floor(Math.random() * 15) + 5 },
            { selector: '.stat-item:nth-child(4) .stat-number', value: Math.floor(Math.random() * 200) + 100 }
        ];

        stats.forEach(stat => {
            const element = document.querySelector(stat.selector);
            if (element) {
                this.animateNumber(element, parseInt(element.textContent), stat.value);
            }
        });
    }

    animateNumber(element, start, end) {
        const duration = 1000;
        const range = end - start;
        const startTime = performance.now();

        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.floor(start + (range * this.easeOutCubic(progress)));
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };

        requestAnimationFrame(updateNumber);
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    updateRecentActivity() {
        // This would typically fetch from an API
        // For now, we'll just add some dynamic timestamps
        const activityItems = document.querySelectorAll('.activity-time');
        activityItems.forEach((item, index) => {
            const hours = [2, 4, 24][index] + Math.floor(Math.random() * 2);
            if (hours < 24) {
                item.textContent = `${hours} hours ago`;
            } else {
                item.textContent = `${Math.floor(hours / 24)} day${Math.floor(hours / 24) > 1 ? 's' : ''} ago`;
            }
        });
    }

    loadHRData() {
        console.log('Loading HR Management data...');
        // Future implementation for HR system
    }

    loadTimeTrackingData() {
        console.log('Loading Time Tracking data...');
        // Future implementation for time tracking system
    }

    loadProjectsData() {
        console.log('Loading Projects data...');
        // Future implementation for project management system
    }

    loadFilesData() {
        console.log('Loading Files data...');
        // Future implementation for file database system
    }

    setupInteractiveElements() {
        // Add hover effects and interactions
        this.setupCardHoverEffects();
        this.setupResponsiveMenu();
    }

    setupCardHoverEffects() {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-4px)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    }

    setupResponsiveMenu() {
        // Handle responsive navigation on mobile
        if (window.innerWidth <= 480) {
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => {
                const text = item.querySelector('span:last-child');
                if (text) {
                    item.setAttribute('title', text.textContent);
                }
            });
        }
    }

    // Utility methods for future use
    showNotification(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        // Future implementation for toast notifications
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.upPlatform = new UPPlatform();
    
    // Add some global event listeners
    window.addEventListener('resize', () => {
        window.upPlatform.setupResponsiveMenu();
    });
    
    console.log('UP Platform initialized successfully!');
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UPPlatform;
}