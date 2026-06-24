/**
 * Tharun Thomas Eapen - Portfolio Website Interaction Script
 * Performance-focused scroll-spy and light accessibility enhancements.
 */

document.addEventListener('DOMContentLoaded', () => {
    setupScrollSpy();
    setupCustomCursor();
    setupCustomSmoothScroll();
});

/**
 * Highlights active navigation links based on current scroll position.
 */
function setupScrollSpy() {
    const navLinks = document.querySelectorAll('.main-nav a');
    const sections = document.querySelectorAll('section[id]');
    
    if (!navLinks.length || !sections.length) return;

    // Use IntersectionObserver for high performance scroll tracking
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger when section occupies the active reading area
        threshold: 0
    };

    const observerCallback = (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                        link.setAttribute('aria-current', 'page');
                    } else {
                        link.classList.remove('active');
                        link.removeAttribute('aria-current');
                    }
                });
            }
        });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach(section => observer.observe(section));
}

/**
 * Initializes custom cursor trailing ring and mouse-tracking spotlight gradient.
 */
function setupCustomCursor() {
    // 1. Accessibility & Device Feature detection
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (isTouch || prefersReducedMotion) return;

    const cursorDot = document.getElementById('custom-cursor-dot');
    const cursorRing = document.getElementById('custom-cursor-ring');
    const root = document.documentElement;

    if (!cursorDot || !cursorRing) return;

    let mouseX = -100;
    let mouseY = -100;
    let isMoving = false;

    // 2. Mouse Coordinate Tracking via requestAnimationFrame
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!isMoving) {
            isMoving = true;
            requestAnimationFrame(updateCursorPosition);
        }
    }, { passive: true });

    function updateCursorPosition() {
        // Update custom cursor positions in viewport
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        cursorRing.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

        // Sync viewport mouse coordinates to CSS custom variables (adjusts body radial background gradient)
        root.style.setProperty('--mouse-x', `${mouseX}px`);
        root.style.setProperty('--mouse-y', `${mouseY}px`);

        // Show custom cursor on first movement
        if (!root.classList.contains('has-custom-cursor')) {
            root.classList.add('has-custom-cursor');
        }

        isMoving = false;
    }

    // 3. Document Entry / Exit Visibility handlers
    document.addEventListener('mouseleave', () => {
        root.classList.remove('has-custom-cursor');
    });

    document.addEventListener('mouseenter', () => {
        root.classList.add('has-custom-cursor');
    });

    // 4. Hover states over interactive elements (using performant event delegation)
    window.addEventListener('mouseover', (e) => {
        const target = e.target.closest('a, button, .btn, [role="button"]');
        if (target) {
            cursorDot.classList.add('hovering');
            cursorRing.classList.add('hovering');

            // Detect if hovering over detailed project links/buttons
            if (target.classList.contains('project-details-link') || target.closest('.project-meta-links')) {
                cursorRing.classList.add('hovering-view');
            }
        }
    });

    window.addEventListener('mouseout', (e) => {
        const target = e.target.closest('a, button, .btn, [role="button"]');
        if (target) {
            cursorDot.classList.remove('hovering');
            cursorRing.classList.remove('hovering');
            cursorRing.classList.remove('hovering-view');
        }
    });

    // 5. Click states (mousedown/mouseup)
    window.addEventListener('mousedown', () => {
        cursorDot.classList.add('clicking');
        cursorRing.classList.add('clicking');
    });

    window.addEventListener('mouseup', () => {
        cursorDot.classList.remove('clicking');
        cursorRing.classList.remove('clicking');
    });
}

let currentScrollFrameId = null;

/**
 * Cancels any active scroll animation and removes scroll interruption listeners.
 */
function cancelScrollAnimation() {
    if (currentScrollFrameId !== null) {
        cancelAnimationFrame(currentScrollFrameId);
        currentScrollFrameId = null;
    }
    
    // Remove the window scroll interruption event listeners
    window.removeEventListener('wheel', cancelScrollAnimation);
    window.removeEventListener('touchmove', cancelScrollAnimation);
    window.removeEventListener('pointerdown', cancelScrollAnimation);
    window.removeEventListener('keydown', handleScrollKeydown);
}

/**
 * Specifically intercepts scroll-relevant keys to cancel scroll animation.
 */
function handleScrollKeydown(e) {
    const key = e.key;
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(key)) {
        cancelScrollAnimation();
    }
}

/**
 * Intercepts internal link clicks to perform a slower, premium eased scroll animation.
 */
function setupCustomSmoothScroll() {
    const internalLinks = document.querySelectorAll('a[href^="#"]');
    
    internalLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            // Allow skip links to navigate instantly without interruption
            if (targetId === '#' || this.classList.contains('skip-link')) return;
            
            const targetElement = document.querySelector(targetId);
            if (!targetElement) return;
            
            e.preventDefault();
            
            const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
            const elementPosition = targetElement.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerHeight;
            
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (prefersReducedMotion) {
                window.scrollTo({ top: offsetPosition, behavior: 'auto' });
                return;
            }
            
            smoothScrollTo(offsetPosition, 1500); // Premium slow transition duration (1500ms)
        });
    });
}

/**
 * Eased scroll loop using requestAnimationFrame, fully interruptible.
 */
function smoothScrollTo(targetPosition, duration) {
    // Cancel any active animation loops
    cancelScrollAnimation();
    
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    let startTime = null;
    
    // Listeners to cancel animation on user input
    window.addEventListener('wheel', cancelScrollAnimation, { passive: true });
    window.addEventListener('touchmove', cancelScrollAnimation, { passive: true });
    window.addEventListener('pointerdown', cancelScrollAnimation, { passive: true });
    window.addEventListener('keydown', handleScrollKeydown, { passive: true });
    
    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = easeInOutQuint(timeElapsed, startPosition, distance, duration);
        
        window.scrollTo(0, run);
        
        if (timeElapsed < duration) {
            currentScrollFrameId = requestAnimationFrame(animation);
        } else {
            window.scrollTo(0, targetPosition);
            cancelScrollAnimation(); // Clean up listeners
        }
    }
    
    // easeInOutQuint timing function for a highly polished, cinematic slow scroll glide
    function easeInOutQuint(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t * t * t * t + b;
        t -= 2;
        return c / 2 * (t * t * t * t * t + 2) + b;
    }
    
    currentScrollFrameId = requestAnimationFrame(animation);
}
