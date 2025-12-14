# YouTube Video Summarizer - Project Overview

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    YouTube Website                          │
│  (https://www.youtube.com/watch?v=...)                     │
└─────────────────────────────┬───────────────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   content.js       │
                    │ (Content Script)   │
                    │                    │
                    │ • Detect videos   │
                    │ • Add 📝 button   │
                    │ • Handle clicks   │
                    └─────────┬──────────┘
                              │
                              │ chrome.runtime.sendMessage
                              │
                    ┌─────────▼──────────┐
                    │  background.js     │
                    │ (Service Worker)   │
                    │                    │
                    │ • Handle messages │
                    │ • API calls       │
                    │ • Caching         │
                    │ • Retries         │
                    └────────┬──────┬───┘
                             │      │
                ┌────────────▼─┐  ┌▼────────────┐
                │   Chrome     │  │ Gemini API  │
                │   Storage    │  │ (Google)    │
                │              │  │             │
                │ • API Keys   │  │ • v1beta    │
                │ • Summaries  │  │ • Models    │
                │ • Cache      │  │ • Generate  │
                └──────────────┘  │             │
                                  └─────────────┘

                    ┌─────────▼──────────┐
                    │   popup.html/js    │
                    │ (Settings UI)      │
                    │                    │
                    │ • API key input   │
                    │ • Save/Clear      │
                    │ • Help docs       │
                    └────────────────────┘
```

## Data Flow

### Summary Generation Flow

```
User clicks 📝 button on YouTube
         │
         ▼
content.js extracts video info
         │
         ▼
Sends message to background.js
         │
         ▼
background.js checks cache
         │
    ┌────┴────┐
    │          │
   YES        NO
    │          │
    ▼          ▼
Return     Get API key from storage
cached        │
summary       ▼
    │     Check if API key exists
    │          │
    │      ┌───┴───┐
    │     YES      NO
    │      │        │
    │      ▼        ▼
    │   Call API  Return error
    │      │      message
    │      ▼
    │   Parse response
    │      │
    │      ▼
    │   Cache summary
    │      │
    └──────┼─────
           │
           ▼
    Display in modal
```

### Retry Mechanism

```
API Call Attempt 1
         │
    ┌────┴─────┐
    │           │
 Success     Failure
    │           │
    ▼           ▼
Return      Wait 1s
         Attempt 2
             │
        ┌────┴─────┐
        │           │
     Success     Failure
        │           │
        ▼           ▼
    Return      Wait 2s
             Attempt 3
                 │
            ┌────┴─────┐
            │           │
         Success     Failure
            │           │
            ▼           ▼
        Return      Return error
```

## Component Responsibilities

### manifest.json
- **Role**: Extension configuration
- **Key Configs**:
  - Manifest v3 format
  - Content script injection point
  - Background service worker
  - Required permissions
  - Popup window setup
  - Icons specification

### content.js
- **Role**: YouTube page interaction
- **Key Responsibilities**:
  - Inject UI elements into YouTube
  - Monitor page DOM changes
  - Handle user interactions
  - Display results to users
  - Format user-facing messages

### background.js
- **Role**: API orchestration and data management
- **Key Responsibilities**:
  - API communication
  - Response caching
  - Error handling
  - Retry logic
  - API key management

### popup.html/popup.js
- **Role**: User settings
- **Key Responsibilities**:
  - API key configuration
  - Storage management
  - User guidance
  - Help documentation

### styles.css
- **Role**: Visual presentation
- **Key Responsibilities**:
  - Button styling
  - Modal design
  - Loading animations
  - Responsive layout
  - Dark mode support
  - Accessibility

## Key Features

### 1. Smart Caching
- Reduces API calls
- 7-day expiry ensures fresh content
- Automatic cleanup of old entries
- Per-video caching (indexed by video ID)

### 2. Robust Error Handling
- API key validation
- Rate limit handling (429)
- Invalid key detection (401/403)
- Network error recovery
- User-friendly error messages

### 3. Intelligent Retry Mechanism
- Up to 3 retry attempts
- Exponential backoff (1s, 2s, 4s)
- Prevents overwhelming API
- Preserves user experience

### 4. Seamless YouTube Integration
- Dynamic content support
- MutationObserver for new videos
- Non-intrusive UI
- Performance optimized

### 5. Security
- Secure API key storage
- HTML escaping for user content
- No external data transmission
- Safe Gemini API configuration

## Configuration Constants

```javascript
// Caching
CACHE_KEY_PREFIX = 'summary_'
CACHE_EXPIRY_TIME = 7 days = 604,800,000 ms

// Retry
MAX_RETRIES = 3
Backoff = [1s, 2s, 4s]

// API
Endpoint = generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro
Temperature = 0.7 (balanced)
TopK = 40
TopP = 0.95
MaxTokens = 500
```

## Storage Structure

### Chrome Sync Storage
```
{
  "apiKey": "your-api-key-here"
}
```

### Chrome Local Storage
```
{
  "summary_dQw4w9WgXcQ": {
    "summary": "Video summary text...",
    "timestamp": 1702553640000
  },
  "summary_jNQXAC9IVRw": {
    "summary": "Another summary...",
    "timestamp": 1702553641000
  }
  // ... more cached summaries
}
```

## API Request Format

```json
{
  "contents": [{
    "parts": [{
      "text": "Summarize this YouTube video..."
    }]
  }],
  "generationConfig": {
    "temperature": 0.7,
    "topK": 40,
    "topP": 0.95,
    "maxOutputTokens": 500
  },
  "safetySettings": [
    {
      "category": "HARM_CATEGORY_HATE_SPEECH",
      "threshold": "BLOCK_MEDIUM_AND_ABOVE"
    },
    // ... other safety categories
  ]
}
```

## User Workflow

### First Time Setup
1. Install extension from chrome://extensions/
2. Click extension icon
3. Get API key from Google AI Studio
4. Paste and save in settings
5. Navigate to YouTube

### Regular Use
1. Watch YouTube video
2. See 📝 button on thumbnails
3. Click to generate summary
4. Read summary in modal
5. Close and continue watching

### Troubleshooting
1. Open extension settings
2. Check API key is present
3. Verify it's not expired
4. Try generating summary again
5. Check browser console (F12) for errors

## Performance Considerations

- **Cache Hit**: Instant display (< 100ms)
- **First API Call**: 2-5 seconds
- **Retry with backoff**: Max 7 seconds (1s + 2s + 4s)
- **Non-blocking**: UI remains responsive
- **Memory**: Minimal footprint
- **Storage**: ~500 bytes per cached summary

## Security Model

```
User's Computer
  │
  ├─ Chrome Storage
  │  └─ API Key (encrypted by browser)
  │
  ├─ Local Storage
  │  └─ Cached Summaries (local only)
  │
  └─ Network Traffic
     └─ To googleapis.com only
        └─ For Gemini API calls
        └─ API key in header
        └─ HTTPS only
```

## Testing Strategy

### Unit Testing
- JSON validation (manifest.json)
- JavaScript syntax (all .js files)
- CSS compilation
- HTML structure

### Integration Testing
- Content script injection
- Message passing
- Cache operations
- API communication

### User Testing
- Icon visibility
- Summary generation
- Error handling
- Settings persistence

### Edge Cases
- Missing API key
- Expired API key
- Network failures
- Quota exceeded
- Invalid responses
- Page navigation
- Dynamic content loading
