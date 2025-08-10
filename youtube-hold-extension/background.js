// Background script for YouTube Hold Extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'openTab') {
        chrome.tabs.create({
            url: request.url,
            active: false // Open in background tab
        });
        sendResponse({status: 'tab_opened'});
    }
});

// Optional: Add context menu item for manual new tab opening
chrome.contextMenus.create({
    id: 'youtube-new-tab',
    title: 'Open YouTube video in new tab',
    contexts: ['link', 'video'],
    documentUrlPatterns: ['*://*.youtube.com/*']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'youtube-new-tab') {
        let url = info.linkUrl || info.srcUrl;
        if (url) {
            chrome.tabs.create({
                url: url,
                active: false
            });
        }
    }
});