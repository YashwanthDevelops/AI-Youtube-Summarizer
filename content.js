// Configuration
const CONFIG = {
    ICON_CLASS: 'yt-summary-icon',
    ICON_HTML: `
        <div class="yt-summary-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5C3.89543 3 3 3.89543 5 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z" stroke="currentColor" stroke-width="2"/>
                <path d="M8 10H16M8 14H16M8 18H12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
        </div>
    `
};

// Main class to handle YouTube video summary functionality
class YouTubeSummary {
    constructor() {
        this.initialized = false;
        this.observer = null;
    }

    init() {
        if (this.initialized) return;
        
        // Start observing for new video thumbnails
        this.observer = new MutationObserver(this.handleMutations.bind(this));
        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Initial scan for existing thumbnails
        this.scanForThumbnails();
        this.initialized = true;
    }

    scanForThumbnails() {
        const thumbnails = document.querySelectorAll('ytd-thumbnail');
        thumbnails.forEach(thumbnail => this.addSummaryIcon(thumbnail));
    }

    handleMutations(mutations) {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeName === 'YTD-THUMBNAIL') {
                    this.addSummaryIcon(node);
                }
            });
        });
    }

    addSummaryIcon(thumbnail) {
        if (thumbnail.querySelector(`.${CONFIG.ICON_CLASS}`)) return;

        const iconContainer = document.createElement('div');
        iconContainer.innerHTML = CONFIG.ICON_HTML;
        const icon = iconContainer.firstElementChild;
        
        // Position the icon in the top-right corner
        icon.style.position = 'absolute';
        icon.style.top = '8px';
        icon.style.right = '8px';
        icon.style.zIndex = '1000';
        icon.style.cursor = 'pointer';
        icon.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        icon.style.borderRadius = '50%';
        icon.style.padding = '4px';
        icon.style.color = 'white';
        icon.style.transition = 'transform 0.2s';

        // Add hover effect
        icon.addEventListener('mouseover', () => {
            icon.style.transform = 'scale(1.1)';
        });
        icon.addEventListener('mouseout', () => {
            icon.style.transform = 'scale(1)';
        });

        // Add click handler
        icon.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.handleSummaryClick(thumbnail);
        });

        thumbnail.style.position = 'relative';
        thumbnail.appendChild(icon);
    }

    async handleSummaryClick(thumbnail) {
        const videoId = this.getVideoIdFromThumbnail(thumbnail);
        if (!videoId) return;

        // Show loading state
        const icon = thumbnail.querySelector(`.${CONFIG.ICON_CLASS}`);
        icon.style.opacity = '0.5';

        try {
            // Send message to background script to get summary
            const response = await chrome.runtime.sendMessage({
                action: 'getSummary',
                videoId: videoId
            });

            // Show summary in a popup
            const summaryText = response.summary || "Transcript or summary not available for this video.";
            this.showSummaryPopup(summaryText, thumbnail);
        } catch (error) {
            console.error('Error getting summary:', error);
            // Show error state
            icon.style.opacity = '1';
            icon.style.color = 'red';
        }
    }

    getVideoIdFromThumbnail(thumbnail) {
        const link = thumbnail.querySelector('a');
        if (!link) return null;
        
        const url = new URL(link.href);
        return url.searchParams.get('v');
    }

    showSummaryPopup(summary, thumbnail) {
        // Remove existing popup if any
        const existingPopup = document.querySelector('.yt-summary-popup');
        if (existingPopup) existingPopup.remove();

        // Create popup
        const popup = document.createElement('div');
        popup.className = 'yt-summary-popup';
        popup.innerHTML = `
            <div class="yt-summary-content">
                <h3>Video Summary</h3>
                <p>${summary}</p>
                <button class="yt-summary-close">×</button>
            </div>
        `;

        // Style popup
        popup.style.position = 'fixed';
        popup.style.top = '50%';
        popup.style.left = '50%';
        popup.style.transform = 'translate(-50%, -50%)';
        popup.style.zIndex = '9999';
        popup.style.backgroundColor = 'white';
        popup.style.padding = '20px';
        popup.style.borderRadius = '8px';
        popup.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        popup.style.maxWidth = '500px';
        popup.style.maxHeight = '80vh';
        popup.style.overflow = 'auto';

        // Add close button functionality
        const closeButton = popup.querySelector('.yt-summary-close');
        closeButton.style.position = 'absolute';
        closeButton.style.top = '10px';
        closeButton.style.right = '10px';
        closeButton.style.border = 'none';
        closeButton.style.background = 'none';
        closeButton.style.fontSize = '20px';
        closeButton.style.cursor = 'pointer';
        
        closeButton.addEventListener('click', () => {
            popup.remove();
        });

        document.body.appendChild(popup);
    }
}

// Initialize the extension
const summaryExtension = new YouTubeSummary();
summaryExtension.init();

async function getVideoTranscript(videoId) {
    try {
        const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
        const html = await response.text();
        const regex = /\"captions\":(\{.*?\}),\"videoDetails\"/s;
        const match = html.match(regex);
        if (!match) {
            console.warn('No captions found in page');
            return null;
        }
        const captionsJson = JSON.parse(match[1]);
        const captionTracks = captionsJson.playerCaptionsTracklistRenderer.captionTracks;
        if (!captionTracks || captionTracks.length === 0) {
            console.warn('No caption tracks found');
            return null;
        }
        // Use the first caption track (usually English)
        const captionUrl = captionTracks[0].baseUrl;
        console.log("Fetching transcript from URL:", captionUrl);
        const captionResponse = await fetch(captionUrl);
        if (!captionResponse.ok) {
            console.warn(`Failed to fetch transcript: HTTP ${captionResponse.status}`);
            return null;
        }
        const captionXml = await captionResponse.text();
        // Parse XML to plain text (very basic)
        const text = captionXml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return text;
    } catch (error) {
        console.error('Error fetching transcript:', error);
        return null;
    }
} 