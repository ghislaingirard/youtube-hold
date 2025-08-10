// YouTube Hold to Open Extension
(function() {
    'use strict';
    
    let holdTimer = null;
    let isHolding = false;
    let holdStarted = false;
    
    // Function to extract video URL from various YouTube elements
    function getVideoUrl(element) {
        // Check if it's a direct link
        if (element.tagName === 'A' && element.href) {
            if (element.href.includes('youtube.com/watch') || element.href.includes('youtu.be/')) {
                return element.href;
            }
        }
        
        // Check if it's a video element or inside a video container
        let videoContainer = element.closest('ytd-video-renderer, ytd-compact-video-renderer, ytd-grid-video-renderer, ytd-rich-item-renderer');
        if (videoContainer) {
            let link = videoContainer.querySelector('a[href*="/watch"]');
            if (link) {
                return new URL(link.href, window.location.origin).href;
            }
        }
        
        // Check if it's a thumbnail or video element
        let parentLink = element.closest('a[href*="/watch"]');
        if (parentLink) {
            return new URL(parentLink.href, window.location.origin).href;
        }
        
        // Check for video thumbnails
        if (element.tagName === 'IMG' && element.src && element.src.includes('ytimg.com')) {
            let link = element.closest('a[href*="/watch"]');
            if (link) {
                return new URL(link.href, window.location.origin).href;
            }
        }
        
        // Check for video elements
        if (element.tagName === 'VIDEO') {
            // For the main video player, get current URL
            if (window.location.pathname === '/watch') {
                return window.location.href;
            }
        }
        
        return null;
    }
    
    // Function to check if element is a YouTube video or video link
    function isVideoElement(element) {
        return getVideoUrl(element) !== null;
    }
    
    // Mouse down handler
    function handleMouseDown(event) {
        // Only handle left mouse button
        if (event.button !== 0) return;
        
        const element = event.target;
        
        if (isVideoElement(element)) {
            holdStarted = true;
            isHolding = false;
            
            // Set timer for 1 second
            holdTimer = setTimeout(() => {
                if (holdStarted) {
                    isHolding = true;
                    const videoUrl = getVideoUrl(element);
                    if (videoUrl) {
                        // Open in new tab
                        chrome.runtime.sendMessage({
                            action: 'openTab',
                            url: videoUrl
                        });
                        
                        // Visual feedback (optional)
                        element.style.opacity = '0.7';
                        setTimeout(() => {
                            element.style.opacity = '';
                        }, 200);
                    }
                }
            }, 1000);
        }
    }
    
    // Mouse up handler
    function handleMouseUp(event) {
        if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
        }
        
        // If we were holding, prevent the normal click
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
        }
        
        holdStarted = false;
        
        // Reset isHolding after a brief delay to catch any delayed click events
        setTimeout(() => {
            isHolding = false;
        }, 100);
    }
    
    // Mouse leave handler (in case mouse leaves the element)
    function handleMouseLeave(event) {
        if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
        }
        holdStarted = false;
        isHolding = false;
    }
    
    // Click handler to prevent normal click if we just held
    function handleClick(event) {
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            return false;
        }
    }
    
    // Additional handlers for various YouTube events
    function handleAuxClick(event) {
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            return false;
        }
    }
    
    function handlePointerUp(event) {
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            return false;
        }
    }
    
    // Add event listeners with capture phase to intercept early
    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);
    document.addEventListener('mouseleave', handleMouseLeave, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('auxclick', handleAuxClick, true);
    document.addEventListener('pointerup', handlePointerUp, true);
    
    // Additional YouTube-specific event prevention
    document.addEventListener('yt-navigate-start', (event) => {
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
        }
    }, true);
    
    document.addEventListener('yt-page-data-updated', (event) => {
        if (isHolding) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
        }
    }, true);
    
    // Handle dynamic content loading (YouTube is a SPA)
    const observer = new MutationObserver((mutations) => {
        // YouTube loads content dynamically, so we need to handle new elements
        // The event listeners are attached to document, so they should catch new elements
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    // Message listener for background script communication
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'ping') {
            sendResponse({status: 'ok'});
        }
    });
    
})();