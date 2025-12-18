// Configuration
const CONFIG = {
    DEEPSEEK_API_ENDPOINT: 'https://api.deepseek.com/v1/chat/completions',
    YOUTUBE_API_ENDPOINT: 'https://www.googleapis.com/youtube/v3',
    DEFAULT_YOUTUBE_API_KEY: 'AIzaSyCaZRW-P05CwCE61H45dVDIuisYdr1bwpc', // Replace this with your actual YouTube API key
    CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    MAX_RETRIES: 3
};

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSummary') {
        handleSummaryRequest(request.videoId)
            .then(sendResponse)
            .catch(error => sendResponse({ error: error.message }));
        return true; // Required for async response
    }
});

async function handleSummaryRequest(videoId) {
    // Check cache first
    const cachedSummary = await checkCache(videoId);
    if (cachedSummary) {
        return { summary: cachedSummary };
    }

    // Get video transcript
    const transcript = await getVideoTranscript(videoId);
    if (!transcript) {
        throw new Error('Could not fetch video transcript');
    }

    // Get summary from DeepSeek API
    const summary = await getSummaryFromAPI(transcript);
    
    // Cache the summary
    await cacheSummary(videoId, summary);

    return { summary };
}

async function checkCache(videoId) {
    const result = await chrome.storage.local.get(videoId);
    if (result[videoId]) {
        const { summary, timestamp } = result[videoId];
        if (Date.now() - timestamp < CONFIG.CACHE_DURATION) {
            return summary;
        }
        // Remove expired cache
        await chrome.storage.local.remove(videoId);
    }
    return null;
}

async function cacheSummary(videoId, summary) {
    await chrome.storage.local.set({
        [videoId]: {
            summary,
            timestamp: Date.now()
        }
    });
}

async function getVideoTranscript(videoId) {
    try {
        // First, get the video captions track ID
        const captionsResponse = await fetch(
            `${CONFIG.YOUTUBE_API_ENDPOINT}/captions?` +
            `videoId=${videoId}&` +
            `part=snippet&` +
            `key=${CONFIG.DEFAULT_YOUTUBE_API_KEY}`
        );

        if (!captionsResponse.ok) {
            throw new Error('Failed to fetch video captions');
        }

        const captionsData = await captionsResponse.json();
        if (!captionsData.items || captionsData.items.length === 0) {
            throw new Error('No captions available for this video');
        }

        // Get the first available caption track
        const captionTrackId = captionsData.items[0].id;

        // Download the actual transcript
        const transcriptResponse = await fetch(
            `${CONFIG.YOUTUBE_API_ENDPOINT}/captions/${captionTrackId}?` +
            `key=${CONFIG.DEFAULT_YOUTUBE_API_KEY}`
        );

        if (!transcriptResponse.ok) {
            throw new Error('Failed to fetch transcript');
        }

        const transcriptData = await transcriptResponse.json();
        return transcriptData.text;
    } catch (error) {
        console.error('Error fetching transcript:', error);
        return null;
    }
}

async function getSummaryFromAPI(transcript) {
    const apiKey = await getDeepseekApiKey();
    if (!apiKey) {
        throw new Error('Please configure your DeepSeek API key in the extension settings');
    }

    let retries = 0;
    while (retries < CONFIG.MAX_RETRIES) {
        try {
            const response = await fetch(CONFIG.DEEPSEEK_API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "deepseek-chat",
                    messages: [
                        {
                            role: "system",
                            content: "You are a helpful assistant that summarizes YouTube video transcripts. Provide concise, informative summaries that capture the main points and key takeaways."
                        },
                        {
                            role: "user",
                            content: `Please summarize the following video transcript:\n\n${transcript}`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            retries++;
            if (retries === CONFIG.MAX_RETRIES) {
                throw new Error(`Failed to get summary after ${CONFIG.MAX_RETRIES} attempts: ${error.message}`);
            }
            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retries) * 1000));
        }
    }
}

async function getDeepseekApiKey() {
    const result = await chrome.storage.local.get('deepseekApiKey');
    return result.deepseekApiKey;
}

// Listen for API key updates
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateApiKey') {
        chrome.storage.local.set({ 
            deepseekApiKey: request.deepseekApiKey
        })
            .then(() => sendResponse({ success: true }))
            .catch(error => sendResponse({ error: error.message }));
        return true;
    }
}); 