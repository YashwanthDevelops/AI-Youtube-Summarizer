# YouTube Video Summarizer Chrome Extension

An AI-powered Chrome extension that adds intelligent video summaries to YouTube using Google's Gemini 2.5 Pro API.

## Features

- **AI-Powered Summaries**: Uses Gemini 2.5 Pro to generate intelligent video summaries
- **Easy Setup**: Simple configuration interface for API key management
- **Smart Caching**: Automatically caches summaries to avoid redundant API calls
- **YouTube Integration**: Seamlessly integrates with YouTube's video interface
- **Retry Mechanism**: Automatic retry on failed requests with exponential backoff
- **Error Handling**: Graceful error messages for various scenarios
- **Dark Mode Support**: Responsive design with dark mode compatibility

## Installation

### Prerequisites
- Google Chrome (version 88+)
- Gemini 2.5 Pro API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Setup Steps

1. **Get an API Key**
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Click "Create API Key"
   - Copy the generated API key

2. **Install the Extension**
   - Clone or download this repository
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (top-right corner)
   - Click "Load unpacked"
   - Select the extension directory

3. **Configure API Key**
   - Click the extension icon in Chrome toolbar
   - Paste your Gemini API key in the configuration panel
   - Click "Save API Key"

## Usage

1. Visit any YouTube video
2. Look for the 📝 button on video thumbnails or in the video container
3. Click the summary button
4. Wait for the AI to generate a summary
5. Read the summary in the modal popup

## Project Structure

```
├── manifest.json          # Chrome extension configuration
├── background.js          # Service worker (API calls, caching)
├── content.js            # Content script (YouTube injection)
├── popup.html            # Settings interface
├── popup.js              # Settings logic
├── styles.css            # Styling for popup and content
├── images/               # Extension icons
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── README.md             # This file
```

## File Descriptions

### manifest.json
Defines the extension configuration:
- Manifest v3 format
- Content scripts for YouTube injection
- Background service worker
- Required permissions and host permissions
- Popup window configuration
- Extension icons

### background.js
Service worker that handles:
- Message listening from content scripts
- API calls to Gemini 2.5 Pro
- Response caching with 7-day expiry
- Retry mechanism (max 3 retries with exponential backoff)
- API key management from Chrome storage

### content.js
Injects into YouTube pages and:
- Detects video thumbnails and containers
- Adds summary buttons to videos
- Listens for click events
- Extracts video information
- Displays loading and result states
- Handles errors gracefully

### popup.html & popup.js
Configuration interface featuring:
- API key input field
- Save/Clear buttons
- Status messages
- Help documentation
- Usage instructions

### styles.css
Comprehensive styling for:
- Popup interface (modern, clean design)
- Summary modal (responsive)
- Summary buttons (hover effects)
- Loading states
- Error states
- Dark mode support
- Smooth animations

## API Integration

### Gemini 2.5 Pro API
The extension uses the Gemini 2.5 Pro API for video summarization:

```
Endpoint: https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent
Method: POST
Authentication: API Key query parameter
```

### Request Configuration
- **Temperature**: 0.7 (balanced creativity and accuracy)
- **TopK**: 40
- **TopP**: 0.95
- **MaxOutputTokens**: 500
- **Safety Filters**: Enabled for all categories

## Caching System

Summaries are automatically cached:
- **Storage**: Chrome local storage
- **Cache Key**: `summary_{videoId}`
- **Expiry**: 7 days
- **Persistence**: Automatic cleanup of expired entries

## Error Handling

The extension handles various error scenarios:
- Missing API key
- Invalid or expired API keys (HTTP 401/403)
- API quota exceeded (HTTP 429)
- Network errors
- Invalid API responses
- Automatic retries with exponential backoff

## Security

- API keys are stored securely in Chrome's sync storage
- No data is sent to external servers except Gemini API
- Summaries are cached locally only
- Input validation and HTML escaping to prevent injection

## Permissions

The extension requests the following permissions:
- `storage`: To store API key and cached summaries
- `tabs`: To access current tab information
- `activeTab`: To access the active tab
- `scripting`: To inject content script
- `host_permissions`: For googleapis.com and YouTube

## Version History

### v1.0.0
- Initial release
- YouTube integration
- Gemini 2.5 Pro summarization
- Caching system
- Settings interface

## Support & Issues

For issues or feature requests, please create an issue in the repository.

## License

This project is provided as-is for educational and personal use.

## Privacy

- No user data is collected beyond what's necessary for video summarization
- API keys are stored locally in Chrome's secure storage
- Summaries are cached locally and not shared with third parties
- Only the Gemini API key and basic video information are sent to Google's servers
