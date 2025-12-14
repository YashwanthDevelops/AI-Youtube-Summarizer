# Setup Guide - YouTube Video Summarizer Chrome Extension

## Quick Start

### Step 1: Get Your API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account (create one if needed)
3. Click the **"Create API Key"** button
4. Copy the generated API key to your clipboard
5. Keep this key safe - you'll need it in the next step

### Step 2: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. In the top-right corner, enable **"Developer mode"**
3. Click the **"Load unpacked"** button
4. Navigate to and select the YouTube Summarizer extension folder
5. The extension should appear in your extensions list

### Step 3: Configure the Extension

1. Click the YouTube Summarizer icon in your Chrome toolbar (top-right)
2. Paste your API key in the **"Gemini 2.5 Pro API Key"** field
3. Click the **"Save API Key"** button
4. You should see a "API key saved successfully!" message

### Step 4: Start Using

1. Go to any YouTube video (e.g., youtube.com/watch?v=...)
2. You'll see a **📝** button on video thumbnails
3. Click the button to generate an AI summary
4. The summary will appear in a popup window
5. Click the **✕** to close the summary

## Troubleshooting

### "API key not configured" Error
- Make sure you've saved your API key in the extension settings
- Check that you're using the correct API key from Google AI Studio

### "Invalid or expired API key" Error
- Regenerate your API key at [Google AI Studio](https://makersuite.google.com/app/apikey)
- Delete the old key and save the new one in the extension settings
- Try requesting a summary again

### "API quota exceeded" Error
- You've hit Google's rate limit for the Gemini API
- Wait a while (usually a few minutes to hours depending on your plan)
- The extension will automatically retry

### Summary Button Not Appearing
- Make sure you're on a YouTube video page (youtube.com/watch?v=...)
- Refresh the page (Ctrl+R or Cmd+R)
- Make sure the extension is enabled in `chrome://extensions/`

### Chrome Won't Load the Extension
- Check the browser console (F12) for errors
- Make sure manifest.json is in the correct format
- Try removing and re-loading the extension
- Restart Chrome

## API Usage & Billing

- **Free Tier**: Limited free requests (check your quota at Google AI Studio)
- **Paid Tier**: Upgrade to higher quotas as needed
- **Caching**: Summaries are cached automatically to reduce API usage

## Files Overview

- **manifest.json** - Extension configuration (do not modify)
- **background.js** - Handles API calls and caching
- **content.js** - Injects button into YouTube pages
- **popup.html/popup.js** - Settings interface
- **styles.css** - UI styling
- **images/** - Extension icons
- **README.md** - Full documentation
- **.gitignore** - Git configuration

## Advanced Configuration

### Clear Cache
To clear cached summaries:
1. Open DevTools (F12)
2. Go to Application → Chrome Storage → Local Storage
3. Find entries starting with `summary_`
4. Delete them manually

### View Browser Console
To debug issues:
1. Right-click on the page
2. Select "Inspect"
3. Go to the Console tab
4. Check for error messages

### Check Extension Storage
To view saved API keys and cache:
1. Right-click the extension icon
2. Select "Manage extension"
3. Scroll down and click "Service worker"
4. Open DevTools and check Application storage

## Security Notes

- API keys are stored in Chrome's sync storage (encrypted by browser)
- Keys are only sent to googleapis.com for API calls
- No data is stored on external servers
- Cache is stored locally on your computer only
- Always use HTTPS (automatic for googleapis.com)

## Performance Tips

- Summaries are cached for 7 days - reused summaries are instant
- The extension doesn't block page rendering
- API calls happen in the background
- Use the retry mechanism - don't spam requests

## Getting Help

If you encounter issues:
1. Check this SETUP.md file
2. Check README.md for more details
3. Review console errors (DevTools → Console)
4. Verify your API key is correct
5. Try clearing cache and reloading

## Support

For the latest documentation and updates, visit the GitHub repository.
