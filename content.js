// Extract video ID from URL
function getVideoIdFromUrl(url) {
  const videoIdMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return videoIdMatch ? videoIdMatch[1] : null;
}

// Extract video title from the page
function getVideoTitle() {
  const titleElement = document.querySelector('h1.title yt-formatted-string') ||
                       document.querySelector('[data-title-tooltip]') ||
                       document.querySelector('meta[name="title"]');
  
  if (titleElement) {
    if (titleElement.getAttribute('data-title-tooltip')) {
      return titleElement.getAttribute('data-title-tooltip');
    }
    if (titleElement.getAttribute('content')) {
      return titleElement.getAttribute('content');
    }
    return titleElement.textContent.trim();
  }
  
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    return ogTitle.getAttribute('content');
  }
  
  return 'YouTube Video';
}

// Inject summary button into video thumbnail
function injectSummaryButton(thumbnailElement) {
  // Check if we already added a button to this thumbnail
  if (thumbnailElement.querySelector('.yt-summarizer-btn')) {
    return;
  }

  const button = document.createElement('button');
  button.className = 'yt-summarizer-btn';
  button.innerHTML = '📝';
  button.title = 'Get AI Summary';
  button.setAttribute('aria-label', 'Get AI Summary');

  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const videoLink = thumbnailElement.closest('a[href*="watch?v="]') ||
                      thumbnailElement.closest('[data-video-id]');
    if (videoLink) {
      const href = videoLink.href || '';
      const videoId = videoLink.getAttribute('data-video-id') || getVideoIdFromUrl(href);
      if (videoId) {
        handleSummaryRequest(videoId, href || window.location.href);
      }
    }
  });

  thumbnailElement.style.position = 'relative';
  thumbnailElement.appendChild(button);
}

// Find all video thumbnails and inject buttons
function findAndInjectButtons() {
  const selectors = [
    'a[href*="watch?v="] img.yt-core-image',
    'a[href*="watch?v="] img.yt-image-grid-item-thumbnail-image',
    'a[href*="watch?v="] img',
    '[data-video-id] img.yt-core-image',
    'ytd-thumbnail'
  ];

  let injected = 0;
  for (const selector of selectors) {
    document.querySelectorAll(selector).forEach((img) => {
      const parent = img.closest('a[href*="watch?v="]') || 
                    img.closest('[data-video-id]') ||
                    img.closest('ytd-thumbnail') ||
                    img.parentElement;
      
      if (parent && !parent.querySelector('.yt-summarizer-btn')) {
        injectSummaryButton(parent);
        injected++;
      }
    });
  }

  return injected;
}

// Handle summary request
function handleSummaryRequest(videoId, videoUrl) {
  const summaryContainer = createSummaryContainer();
  
  // Show loading state
  summaryContainer.innerHTML = `
    <div class="yt-summary-loading">
      <div class="yt-spinner"></div>
      <p>Generating summary...</p>
    </div>
  `;

  document.body.appendChild(summaryContainer);

  // Request summary from background script
  chrome.runtime.sendMessage({
    action: 'getSummary',
    videoId,
    videoUrl,
    videoTitle: getVideoTitle()
  }, (response) => {
    if (response && response.success) {
      displaySummary(summaryContainer, response.summary);
    } else {
      displayError(summaryContainer, response?.error || 'Failed to generate summary');
    }
  });
}

// Create summary container
function createSummaryContainer() {
  const container = document.createElement('div');
  container.className = 'yt-summary-modal';
  
  const closeBtn = document.createElement('button');
  closeBtn.className = 'yt-summary-close';
  closeBtn.innerHTML = '✕';
  closeBtn.addEventListener('click', () => container.remove());
  
  container.appendChild(closeBtn);
  
  return container;
}

// Display summary
function displaySummary(container, summary) {
  container.innerHTML = `
    <button class="yt-summary-close">✕</button>
    <div class="yt-summary-content">
      <h2>Video Summary</h2>
      <div class="yt-summary-text">${escapeHtml(summary)}</div>
    </div>
  `;
  
  container.querySelector('.yt-summary-close').addEventListener('click', () => {
    container.remove();
  });
}

// Display error message
function displayError(container, error) {
  container.innerHTML = `
    <button class="yt-summary-close">✕</button>
    <div class="yt-summary-content yt-summary-error">
      <h2>Error</h2>
      <p>${escapeHtml(error)}</p>
      <p class="yt-summary-hint">Make sure to set your API key in the extension settings.</p>
    </div>
  `;
  
  container.querySelector('.yt-summary-close').addEventListener('click', () => {
    container.remove();
  });
}

// Escape HTML to prevent injection
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Inject buttons when page loads and when new content is added (for scrolling)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    findAndInjectButtons();
  });
} else {
  findAndInjectButtons();
}

// Watch for dynamically loaded content
const observer = new MutationObserver(() => {
  findAndInjectButtons();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
