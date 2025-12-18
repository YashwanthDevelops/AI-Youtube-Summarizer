# YouTube Video Summarizer

A Chrome extension that adds AI-powered video summaries to YouTube using the DeepSeek R1 Zero API.

## Features

- Adds a summary icon to YouTube video thumbnails
- Generates concise summaries using DeepSeek R1 Zero API
- Caches summaries for better performance
- Clean and intuitive user interface
- Error handling and retry mechanism

## Installation

1. Clone this repository or download the source code
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top-right corner
4. Click "Load unpacked" and select the extension directory

## Configuration

Before using the extension, you need to set up your DeepSeek R1 Zero API key:

1. Get your API key from the DeepSeek platform
2. Click the extension icon in Chrome
3. Enter your API key in the settings

## Usage

1. Browse YouTube as usual
2. Look for the summary icon (📝) in the top-right corner of video thumbnails
3. Click the icon to generate a summary
4. Read the summary in the popup window
5. Click the close button (×) to dismiss the summary

## Development

### Project Structure

```
├── manifest.json      # Extension configuration
├── content.js        # Content script for YouTube page injection
├── background.js     # Background script for API handling
├── styles.css        # Styles for UI components
└── icons/           # Extension icons
```

### Building from Source

1. Install dependencies (if any)
2. Make your changes
3. Test the extension locally
4. Package for distribution

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and feature requests, please create an issue in the GitHub repository.

## Acknowledgments

- DeepSeek R1 Zero API for providing the summarization capabilities
- YouTube for the video platform
- Chrome Extension APIs for the extension framework 