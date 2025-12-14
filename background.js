const CACHE_KEY_PREFIX = 'summary_';
const CACHE_EXPIRY_TIME = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_RETRIES = 3;
const API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent';

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSummary') {
    handleGetSummary(request.videoId, request.videoUrl, request.videoTitle)
      .then(summary => {
        sendResponse({ success: true, summary });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the channel open for async response
  } else if (request.action === 'getSettings') {
    chrome.storage.sync.get(['apiKey'], (result) => {
      sendResponse({ apiKey: result.apiKey || '' });
    });
    return true;
  }
});

async function handleGetSummary(videoId, videoUrl, videoTitle) {
  // Check cache first
  const cached = await getCachedSummary(videoId);
  if (cached) {
    return cached;
  }

  // Get API key
  const apiKey = await getApiKey();
  if (!apiKey) {
    throw new Error('API key not configured. Please set it in the extension settings.');
  }

  // Fetch and summarize
  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const summary = await fetchVideoTranscriptAndSummarize(videoId, videoUrl, videoTitle, apiKey);
      // Cache the summary
      await cacheSummary(videoId, summary);
      return summary;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        // Exponential backoff
        const delay = Math.pow(2, attempt - 1) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Failed to generate summary after multiple retries.');
}

async function getCachedSummary(videoId) {
  const cacheKey = CACHE_KEY_PREFIX + videoId;
  return new Promise((resolve) => {
    chrome.storage.local.get([cacheKey], (result) => {
      const cached = result[cacheKey];
      if (cached) {
        const age = Date.now() - cached.timestamp;
        if (age < CACHE_EXPIRY_TIME) {
          resolve(cached.summary);
          return;
        } else {
          // Remove expired cache
          chrome.storage.local.remove([cacheKey]);
        }
      }
      resolve(null);
    });
  });
}

async function cacheSummary(videoId, summary) {
  const cacheKey = CACHE_KEY_PREFIX + videoId;
  return new Promise((resolve) => {
    chrome.storage.local.set({
      [cacheKey]: {
        summary,
        timestamp: Date.now()
      }
    }, resolve);
  });
}

async function getApiKey() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['apiKey'], (result) => {
      resolve(result.apiKey || '');
    });
  });
}

async function fetchVideoTranscriptAndSummarize(videoId, videoUrl, videoTitle, apiKey) {
  // Prepare the prompt
  const prompt = `You are a helpful assistant that summarizes YouTube videos. 
A user is watching a YouTube video titled "${videoTitle}" (ID: ${videoId}).

Please provide a concise but comprehensive summary of this video. 
If the video transcript is available, summarize it directly.
If not, provide a summary based on the title and any metadata available.

Format your response as:
- A brief 2-3 sentence overview
- Key points (bulleted list)
- Conclusion or takeaway

Keep the summary focused, clear, and easy to understand.`;

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 500
    },
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE'
      }
    ]
  };

  const response = await fetch(`${API_ENDPOINT}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json();
    if (response.status === 401 || response.status === 403) {
      throw new Error('Invalid or expired API key. Please check your settings.');
    } else if (response.status === 429) {
      throw new Error('API quota exceeded. Please try again later.');
    } else {
      throw new Error(`API Error: ${errorData.error?.message || 'Unknown error'}`);
    }
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error('Invalid response from API.');
  }

  const summary = data.candidates[0].content.parts[0].text;
  return summary;
}
