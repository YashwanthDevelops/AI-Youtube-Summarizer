# Quick Start Guide

## Installation (2 minutes)

### Step 1: Get API Key
- Go to https://makersuite.google.com/app/apikey
- Sign in with Google
- Click "Create API Key"
- Copy the key

### Step 2: Load Extension
- Open `chrome://extensions/`
- Turn ON "Developer mode" (top right)
- Click "Load unpacked"
- Select this folder
- Done!

### Step 3: Configure
- Click extension icon (🧩) in toolbar
- Paste API key
- Click "Save API Key"
- See success message

## Usage

1. Go to YouTube video
2. Click 📝 button on thumbnail
3. Wait for summary (2-5 seconds first time)
4. Read summary
5. Click ✕ to close

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No 📝 button | Refresh page (F5) |
| "API key not configured" | Save key in settings |
| "Invalid API key" | Get new key from Google AI Studio |
| "API quota exceeded" | Wait a few minutes |
| Extension won't load | Enable Developer mode first |

## Files Explanation

- `manifest.json` - Extension setup
- `background.js` - API calls & caching
- `content.js` - YouTube injection
- `popup.html/js` - Settings
- `styles.css` - Design
- `images/` - Icons

## Settings Storage

- API Key → Chrome Sync Storage (encrypted)
- Cached Summaries → Chrome Local Storage
- Auto cleanup after 7 days

## Performance

- **First request**: 2-5 seconds
- **Cached request**: Instant
- **No page slowdown**: Runs in background

## Need Help?

See README.md for full documentation
See SETUP.md for detailed setup guide
