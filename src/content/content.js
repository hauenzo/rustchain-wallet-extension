/**
 * Content Script
 * 
 * Injects wallet functionality into web pages
 * Enables dApp integration
 */

console.log('RustChain Wallet content script loaded');

/**
 * Inject wallet provider into page context
 */
function injectProvider() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('src/injected.js');
  script.onload = function() {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}

/**
 * Handle messages from injected script
 */
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  
  if (event.data.type && event.data.type === 'RUSTCHAIN_WALLET') {
    // Forward message to background script
    chrome.runtime.sendMessage(event.data, (response) => {
      window.postMessage(
        { type: 'RUSTCHAIN_WALLET_RESPONSE', response },
        '*'
      );
    });
  }
});

/**
 * Check if wallet is connected to this site
 */
async function checkConnection() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['connectedSites'], (result) => {
      const connectedSites = result.connectedSites || {};
      resolve(connectedSites[window.location.origin] || false);
    });
  });
}

/**
 * Connect wallet to site
 */
async function connectSite(address) {
  return new Promise((resolve) => {
    chrome.storage.local.get(['connectedSites'], (result) => {
      const connectedSites = result.connectedSites || {};
      connectedSites[window.location.origin] = address;
      
      chrome.storage.local.set({ connectedSites }, () => {
        resolve({ success: true });
      });
    });
  });
}

// Inject provider on load
injectProvider();

console.log('RustChain Wallet provider injected');
