// Main JavaScript for GameHub
(function() {
    'use strict';

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            const isActive = navMenu.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isActive);
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Game Functionality
    class GameManager {
        constructor() {
            this.initializeGames();
            this.setupEventListeners();
        }

        initializeGames() {
            const gameFrames = document.querySelectorAll('.game-frame iframe');
            gameFrames.forEach(iframe => {
                iframe.addEventListener('load', this.onGameLoad.bind(this));
            });
        }

        setupEventListeners() {
            // Fullscreen functionality
            document.addEventListener('click', (e) => {
                if (e.target.matches('#fullscreen-btn')) {
                    this.toggleFullscreen(e);
                }
            });

            // Game restart functionality
            document.addEventListener('click', (e) => {
                if (e.target.matches('#refresh-btn')) {
                    this.refreshGame(e);
                }
            });
        }

        onGameLoad(event) {
            const iframe = event.target;
            console.log('Game loaded:', iframe.src);
        }

        toggleFullscreen(event) {
            const gameContainer = event.target.closest('.game-container');
            const iframe = gameContainer.querySelector('iframe');
            
            if (!document.fullscreenElement) {
                if (iframe.requestFullscreen) {
                    iframe.requestFullscreen();
                } else if (iframe.webkitRequestFullscreen) {
                    iframe.webkitRequestFullscreen();
                } else if (iframe.msRequestFullscreen) {
                    iframe.msRequestFullscreen();
                }
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
            }
        }

        refreshGame(event) {
            const gameContainer = event.target.closest('.game-container');
            const iframe = gameContainer.querySelector('iframe');
            const currentSrc = iframe.src;
            iframe.src = '';
            setTimeout(() => {
                iframe.src = currentSrc;
            }, 100);
        }
    }

    // Lazy Loading for Images
    const lazyLoadImages = () => {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        const lazyImages = document.querySelectorAll('img.lazy');
        lazyImages.forEach(img => imageObserver.observe(img));
    };

    // Smooth Scroll for Anchor Links
    const smoothScroll = () => {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    };

    // Search Functionality
    class SearchManager {
        constructor() {
            this.searchInput = document.querySelector('#search-input');
            this.searchResults = document.querySelector('#search-results');
            this.allGames = [];
            
            if (this.searchInput) {
                this.init();
            }
        }

        init() {
            // Debounce search input
            let searchTimeout;
            this.searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.performSearch(e.target.value);
                }, 300);
            });
        }

        performSearch(query) {
            if (query.length < 2) {
                this.hideResults();
                return;
            }

            const results = this.allGames.filter(game => 
                game.title.toLowerCase().includes(query.toLowerCase()) ||
                game.category.toLowerCase().includes(query.toLowerCase())
            );

            this.displayResults(results);
        }

        displayResults(results) {
            if (results.length === 0) {
                this.searchResults.innerHTML = '<p class="no-results">No games found</p>';
            } else {
                const html = results.map(game => `
                    <a href="/games/${game.category}/${game.slug}" class="search-result">
                        <h4>${game.title}</h4>
                        <span class="category">${game.category}</span>
                    </a>
                `).join('');
                this.searchResults.innerHTML = html;
            }
            this.showResults();
        }

        showResults() {
            this.searchResults.classList.add('active');
        }

        hideResults() {
            this.searchResults.classList.remove('active');
        }
    }

    // Analytics Helper
    const trackEvent = (category, action, label = null, value = null) => {
        if (typeof gtag !== 'undefined') {
            gtag('event', action, {
                'event_category': category,
                'event_label': label,
                'value': value
            });
        }
    };

    // Cookie Consent
    class CookieConsent {
        constructor() {
            this.consentKey = 'gamehub_cookie_consent';
            this.checkConsent();
        }

        checkConsent() {
            const hasConsent = localStorage.getItem(this.consentKey);
            if (!hasConsent) {
                this.showBanner();
            }
        }

        showBanner() {
            const banner = document.createElement('div');
            banner.className = 'cookie-banner';
            banner.innerHTML = `
                <div class="cookie-content">
                    <p>We use cookies to enhance your gaming experience. By continuing to use our site, you agree to our <a href="/cookie-policy">Cookie Policy</a>.</p>
                    <button class="btn btn-primary" id="accept-cookies">Accept</button>
                </div>
            `;
            document.body.appendChild(banner);

            document.getElementById('accept-cookies').addEventListener('click', () => {
                this.acceptCookies();
                banner.remove();
            });
        }

        acceptCookies() {
            localStorage.setItem(this.consentKey, 'accepted');
            trackEvent('Cookie Consent', 'Accept');
        }
    }

    // Performance Monitoring
    const monitorPerformance = () => {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                const perfData = window.performance.timing;
                const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                console.log('Page load time:', pageLoadTime + 'ms');
                
                // Track if load time is over 3 seconds
                if (pageLoadTime > 3000) {
                    trackEvent('Performance', 'Slow Page Load', window.location.pathname, pageLoadTime);
                }
            });
        }
    };

    // Initialize Everything
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize game manager on game pages
        if (document.querySelector('.game-container')) {
            new GameManager();
        }

        // Initialize search
        new SearchManager();

        // Initialize cookie consent
        new CookieConsent();

        // Setup lazy loading
        lazyLoadImages();

        // Setup smooth scrolling
        smoothScroll();

        // Monitor performance
        monitorPerformance();

        // Track page views
        trackEvent('Page View', 'Load', window.location.pathname);
    });

})();