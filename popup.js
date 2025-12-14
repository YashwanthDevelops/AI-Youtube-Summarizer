const apiKeyInput = document.getElementById('apiKeyInput');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const toggleBtn = document.getElementById('toggleApiKeyBtn');
const statusMessage = document.getElementById('statusMessage');

// Load saved API key when popup opens
document.addEventListener('DOMContentLoaded', loadApiKey);

// Event listeners
saveBtn.addEventListener('click', saveApiKey);
clearBtn.addEventListener('click', clearApiKey);
toggleBtn.addEventListener('click', toggleApiKeyVisibility);

// Load API key from storage
function loadApiKey() {
  chrome.storage.sync.get(['apiKey'], (result) => {
    if (result.apiKey) {
      apiKeyInput.value = result.apiKey;
      showStatus('API key loaded', 'success');
    }
  });
}

// Save API key to Chrome storage
function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    showStatus('Please enter an API key', 'error');
    return;
  }

  // Validate that it looks like an API key (basic validation)
  if (apiKey.length < 20) {
    showStatus('API key seems too short. Please verify it\'s correct.', 'warning');
    return;
  }

  chrome.storage.sync.set({ apiKey }, () => {
    showStatus('API key saved successfully!', 'success');
  });
}

// Clear API key
function clearApiKey() {
  if (confirm('Are you sure you want to delete the API key? You\'ll need to set it again to use the extension.')) {
    chrome.storage.sync.remove(['apiKey'], () => {
      apiKeyInput.value = '';
      showStatus('API key cleared', 'info');
    });
  }
}

// Toggle API key visibility
function toggleApiKeyVisibility() {
  const isPassword = apiKeyInput.type === 'password';
  apiKeyInput.type = isPassword ? 'text' : 'password';
  toggleBtn.textContent = isPassword ? '🙈' : '👁️';
}

// Show status message
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message status-${type}`;
  statusMessage.style.display = 'block';
  
  // Auto-hide success messages after 3 seconds
  if (type === 'success') {
    setTimeout(() => {
      statusMessage.style.display = 'none';
    }, 3000);
  }
}
