/**
 * Popup UI Controller
 * 
 * Main entry point for the wallet popup interface
 */

import { generateMnemonic, generateKeypair } from '../crypto/crypto.js';
import { encryptKeystore } from '../crypto/keystore.js';
import { getBalance } from '../api/rustchain.js';

// State
let wallets = [];
let currentWallet = null;

// DOM Elements
const loadingEl = document.getElementById('loading');
const emptyStateEl = document.getElementById('emptyState');
const walletUIEl = document.getElementById('walletUI');
const createWalletBtn = document.getElementById('createWalletBtn');
const balanceAmountEl = document.getElementById('balanceAmount');
const currentAddressEl = document.getElementById('currentAddress');
const walletsContainerEl = document.getElementById('walletsContainer');
const sendBtn = document.getElementById('sendBtn');
const receiveBtn = document.getElementById('receiveBtn');
const historyBtn = document.getElementById('historyBtn');

/**
 * Initialize the popup
 */
async function init() {
  try {
    // Load wallets from storage
    await loadWallets();
    
    if (wallets.length === 0) {
      showEmptyState();
    } else {
      showWalletUI();
      await updateBalance();
    }
  } catch (error) {
    console.error('Error initializing popup:', error);
    showError('Failed to load wallet');
  }
}

/**
 * Load wallets from Chrome storage
 */
async function loadWallets() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['wallets', 'currentWallet'], (result) => {
      wallets = result.wallets || [];
      currentWallet = result.currentWallet || null;
      resolve();
    });
  });
}

/**
 * Save wallets to Chrome storage
 */
async function saveWallets() {
  return new Promise((resolve) => {
    chrome.storage.local.set({
      wallets,
      currentWallet,
    }, resolve);
  });
}

/**
 * Show empty state (no wallet)
 */
function showEmptyState() {
  loadingEl.classList.add('hidden');
  emptyStateEl.classList.remove('hidden');
}

/**
 * Show wallet UI
 */
function showWalletUI() {
  loadingEl.classList.add('hidden');
  emptyStateEl.classList.add('hidden');
  walletUIEl.classList.remove('hidden');
  
  renderWallets();
  updateCurrentWallet();
}

/**
 * Render wallet list
 */
function renderWallets() {
  if (!walletsContainerEl) return;
  
  walletsContainerEl.innerHTML = wallets.map((wallet, index) => `
    <div class="wallet-item" data-index="${index}">
      <div class="wallet-icon">🦊</div>
      <div class="wallet-info">
        <div class="wallet-name">${wallet.name || 'Wallet ' + (index + 1)}</div>
        <div class="wallet-address">${truncateAddress(wallet.address)}</div>
      </div>
      <div class="wallet-balance">
        <div class="wallet-balance-amount">${wallet.balance || '0.00'} RTC</div>
        <div class="wallet-balance-label">Balance</div>
      </div>
    </div>
  `).join('');
  
  // Add click handlers
  document.querySelectorAll('.wallet-item').forEach((item) => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.index);
      switchWallet(index);
    });
  });
}

/**
 * Update current wallet display
 */
function updateCurrentWallet() {
  if (currentWallet && wallets[currentWallet]) {
    const wallet = wallets[currentWallet];
    balanceAmountEl.textContent = `${wallet.balance || '0.00'} RTC`;
    currentAddressEl.textContent = wallet.address;
  }
}

/**
 * Update balance from node
 */
async function updateBalance() {
  if (!currentWallet || !wallets[currentWallet]) return;
  
  try {
    const wallet = wallets[currentWallet];
    const balanceData = await getBalance(wallet.address);
    
    wallet.balance = balanceData.balance;
    await saveWallets();
    
    updateCurrentWallet();
    renderWallets();
  } catch (error) {
    console.error('Error updating balance:', error);
  }
}

/**
 * Switch to a different wallet
 */
function switchWallet(index) {
  currentWallet = index;
  saveWallets();
  updateCurrentWallet();
  updateBalance();
}

/**
 * Create a new wallet
 */
async function createWallet() {
  try {
    // Generate mnemonic
    const mnemonic = generateMnemonic();
    
    // For demo: show mnemonic (in production, use secure modal)
    const confirmed = confirm(
      'IMPORTANT: Write down your mnemonic phrase and store it safely!\n\n' +
      mnemonic + '\n\n' +
      'Do you have it saved?'
    );
    
    if (!confirmed) {
      return;
    }
    
    // Generate keypair
    const keypair = await generateKeypair(mnemonic);
    
    // Create wallet object
    const wallet = {
      name: `Wallet ${wallets.length + 1}`,
      address: keypair.address,
      publicKey: keypair.publicKey,
      balance: 0,
      createdAt: Date.now(),
    };
    
    // Encrypt and store keystore
    const password = prompt('Create a password to encrypt your wallet:');
    if (!password || password.length < 8) {
      alert('Password must be at least 8 characters');
      return;
    }
    
    const keystore = await encryptKeystore(
      { ...keypair, mnemonic },
      password
    );
    
    wallet.keystore = keystore;
    wallets.push(wallet);
    currentWallet = wallets.length - 1;
    
    await saveWallets();
    
    showWalletUI();
    updateBalance();
    
    alert('Wallet created successfully!');
  } catch (error) {
    console.error('Error creating wallet:', error);
    alert('Failed to create wallet: ' + error.message);
  }
}

/**
 * Truncate address for display
 */
function truncateAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

/**
 * Show error message
 */
function showError(message) {
  alert('Error: ' + message);
}

// Event Listeners
createWalletBtn?.addEventListener('click', createWallet);
sendBtn?.addEventListener('click', () => {
  alert('Send functionality coming soon!');
});
receiveBtn?.addEventListener('click', () => {
  if (currentWallet && wallets[currentWallet]) {
    const address = wallets[currentWallet].address;
    prompt('Your RTC Address (copy this):', address);
  }
});
historyBtn?.addEventListener('click', () => {
  alert('Transaction history coming soon!');
});

// Initialize on load
init();
