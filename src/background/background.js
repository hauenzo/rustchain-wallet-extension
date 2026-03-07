/**
 * Background Service Worker
 * 
 * Handles:
 * - Wallet operations
 * - API communication
 * - Auto-lock timer
 * - Inter-extension messaging
 */

import { generateKeypair, signMessage } from '../crypto/crypto.js';
import { decryptKeystore } from '../crypto/keystore.js';
import { submitTransaction, getBalance } from '../api/rustchain.js';

// State
let unlockedWallets = new Map(); // address -> decrypted wallet data
let autoLockTimer = null;
const AUTO_LOCK_MINUTES = 5;

/**
 * Reset auto-lock timer
 */
function resetAutoLock() {
  if (autoLockTimer) {
    clearTimeout(autoLockTimer);
  }
  
  autoLockTimer = setTimeout(() => {
    lockAllWallets();
  }, AUTO_LOCK_MINUTES * 60 * 1000);
}

/**
 * Lock all wallets (clear decrypted data)
 */
function lockAllWallets() {
  unlockedWallets.clear();
  if (autoLockTimer) {
    clearTimeout(autoLockTimer);
    autoLockTimer = null;
  }
  
  console.log('All wallets locked due to inactivity');
}

/**
 * Unlock a wallet with password
 */
async function unlockWallet(keystore, password) {
  try {
    const walletData = await decryptKeystore(keystore, password);
    unlockedWallets.set(keystore.address, walletData);
    resetAutoLock();
    return { success: true, address: keystore.address };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Get unlocked wallet data
 */
function getUnlockedWallet(address) {
  resetAutoLock();
  return unlockedWallets.get(address);
}

/**
 * Sign a transaction
 */
async function signTransaction(params) {
  const wallet = getUnlockedWallet(params.fromAddress);
  
  if (!wallet) {
    return { success: false, error: 'Wallet locked or not found' };
  }
  
  try {
    // Create transaction data to sign
    const txData = JSON.stringify({
      from: params.fromAddress,
      to: params.toAddress,
      amount: params.amount,
      nonce: params.nonce || Date.now(),
    });
    
    // Sign with private key
    const signature = await signMessage(txData, wallet.privateKey);
    
    return {
      success: true,
      signature,
      publicKey: wallet.publicKey,
      nonce: params.nonce || Date.now(),
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Send RTC
 */
async function sendRTC(params) {
  try {
    // Sign transaction
    const signed = await signTransaction(params);
    
    if (!signed.success) {
      return signed;
    }
    
    // Create transaction object
    const tx = {
      from_address: params.fromAddress,
      to_address: params.toAddress,
      amount_rtc: params.amount,
      memo: params.memo || '',
      nonce: signed.nonce,
      signature: signed.signature,
      public_key: signed.publicKey,
    };
    
    // Submit to node
    const result = await submitTransaction(tx);
    
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Get balance
 */
async function getWalletBalance(address) {
  try {
    const balance = await getBalance(address);
    return { success: true, ...balance };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Handle messages from popup or content scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);
  
  (async () => {
    try {
      switch (message.type) {
        case 'UNLOCK_WALLET':
          const unlockResult = await unlockWallet(
            message.keystore,
            message.password
          );
          sendResponse(unlockResult);
          break;
          
        case 'SIGN_TRANSACTION':
          const signResult = await signTransaction(message.params);
          sendResponse(signResult);
          break;
          
        case 'SEND_RTC':
          const sendResult = await sendRTC(message.params);
          sendResponse(sendResult);
          break;
          
        case 'GET_BALANCE':
          const balanceResult = await getWalletBalance(message.address);
          sendResponse(balanceResult);
          break;
          
        case 'LOCK_WALLETS':
          lockAllWallets();
          sendResponse({ success: true });
          break;
          
        case 'IS_UNLOCKED':
          const isUnlocked = unlockedWallets.has(message.address);
          sendResponse({ unlocked: isUnlocked });
          break;
          
        default:
          sendResponse({ error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  return true; // Keep channel open for async response
});

/**
 * Handle extension installation
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed:', details.reason);
  
  if (details.reason === 'install') {
    // First installation - open welcome page
    chrome.tabs.create({
      url: 'src/popup/popup.html',
    });
  }
});

/**
 * Handle alarms (for auto-lock)
 */
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'autoLock') {
    lockAllWallets();
  }
});

// Set up periodic auto-lock check
chrome.alarms.create('autoLock', { periodInMinutes: 1 });

console.log('RustChain Wallet background service worker started');
