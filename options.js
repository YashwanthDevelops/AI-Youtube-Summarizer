// Load saved API key when the page loads
document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(['deepseekApiKey'], (result) => {
        if (result.deepseekApiKey) {
            document.getElementById('deepseekApiKey').value = result.deepseekApiKey;
        }
    });
});

// Save API key when the save button is clicked
document.getElementById('saveButton').addEventListener('click', () => {
    const deepseekApiKey = document.getElementById('deepseekApiKey').value.trim();
    const status = document.getElementById('status');

    // Validate API key
    if (!deepseekApiKey) {
        showStatus('Please enter your DeepSeek API key', 'error');
        return;
    }

    // Save API key to storage
    chrome.storage.local.set({
        deepseekApiKey: deepseekApiKey
    }, () => {
        showStatus('Settings saved successfully!', 'success');
    });
});

function showStatus(message, type) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${type}`;
    status.style.display = 'block';

    // Hide status after 3 seconds
    setTimeout(() => {
        status.style.display = 'none';
    }, 3000);
} 