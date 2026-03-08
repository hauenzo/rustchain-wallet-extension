/**
 * Injected Script
 * 
 * Injected into web pages to provide wallet API
 * Exposes window.rustchain for dApp interaction
 */

console.log('RustChain Wallet provider initializing...');

/**
 * RustChain Wallet Provider
 */
class RustChainProvider {
  constructor() {
    this.isRustChain = true;
    this.version = '1.0.0';
    this._connected = false;
    this._account = null;
  }

  /**
   * Check if wallet is connected
   */
  async isConnected() {
    return this._connected;
  }

  /**
   * Get connected account
   */
  async getAccount() {
    if (!this._connected) {
      throw new Error('Wallet not connected');
    }
    return this._account;
  }

  /**
   * Request connection to wallet
   */
  async connect() {
    return new Promise((resolve, reject) => {
      // Send request to content script
      window.postMessage(
        {
          type: 'RUSTCHAIN_WALLET',
          action: 'CONNECT',
        },
        '*'
      );

      // Wait for response
      const handler = (event) => {
        if (event.data.type === 'RUSTCHAIN_WALLET_RESPONSE') {
          window.removeEventListener('message', handler);
          
          if (event.data.response.success) {
            this._connected = true;
            this._account = event.data.response.address;
            resolve({ address: this._account });
          } else {
            reject(new Error(event.data.response.error || 'Connection failed'));
          }
        }
      };

      window.addEventListener('message', handler);

      // Timeout after 30 seconds
      setTimeout(() => {
        window.removeEventListener('message', handler);
        reject(new Error('Connection timeout'));
      }, 30000);
    });
  }

  /**
   * Disconnect from wallet
   */
  async disconnect() {
    this._connected = false;
    this._account = null;
    return { success: true };
  }

  /**
   * Get balance
   */
  async getBalance() {
    if (!this._connected) {
      throw new Error('Wallet not connected');
    }

    return new Promise((resolve, reject) => {
      window.postMessage(
        {
          type: 'RUSTCHAIN_WALLET',
          action: 'GET_BALANCE',
          address: this._account,
        },
        '*'
      );

      const handler = (event) => {
        if (event.data.type === 'RUSTCHAIN_WALLET_RESPONSE') {
          window.removeEventListener('message', handler);
          
          if (event.data.response.success) {
            resolve(event.data.response.balance);
          } else {
            reject(new Error(event.data.response.error || 'Failed to get balance'));
          }
        }
      };

      window.addEventListener('message', handler);
    });
  }

  /**
   * Sign a message
   */
  async signMessage(message) {
    if (!this._connected) {
      throw new Error('Wallet not connected');
    }

    return new Promise((resolve, reject) => {
      window.postMessage(
        {
          type: 'RUSTCHAIN_WALLET',
          action: 'SIGN_MESSAGE',
          message: message,
          address: this._account,
        },
        '*'
      );

      const handler = (event) => {
        if (event.data.type === 'RUSTCHAIN_WALLET_RESPONSE') {
          window.removeEventListener('message', handler);
          
          if (event.data.response.success) {
            resolve(event.data.response.signature);
          } else {
            reject(new Error(event.data.response.error || 'Signing failed'));
          }
        }
      };

      window.addEventListener('message', handler);
    });
  }

  /**
   * Send RTC transaction
   */
  async sendTransaction(params) {
    if (!this._connected) {
      throw new Error('Wallet not connected');
    }

    return new Promise((resolve, reject) => {
      window.postMessage(
        {
          type: 'RUSTCHAIN_WALLET',
          action: 'SEND_TRANSACTION',
          params: {
            from: this._account,
            to: params.to,
            amount: params.amount,
            memo: params.memo || '',
          },
        },
        '*'
      );

      const handler = (event) => {
        if (event.data.type === 'RUSTCHAIN_WALLET_RESPONSE') {
          window.removeEventListener('message', handler);
          
          if (event.data.response.success) {
            resolve({
              txHash: event.data.response.txHash,
              success: true,
            });
          } else {
            reject(new Error(event.data.response.error || 'Transaction failed'));
          }
        }
      };

      window.addEventListener('message', handler);
    });
  }

  /**
   * Sign a transaction (low-level)
   */
  async signTransaction(txData) {
    if (!this._connected) {
      throw new Error('Wallet not connected');
    }

    return new Promise((resolve, reject) => {
      window.postMessage(
        {
          type: 'RUSTCHAIN_WALLET',
          action: 'SIGN_TRANSACTION',
          txData: txData,
          address: this._account,
        },
        '*'
      );

      const handler = (event) => {
        if (event.data.type === 'RUSTCHAIN_WALLET_RESPONSE') {
          window.removeEventListener('message', handler);
          
          if (event.data.response.success) {
            resolve({
              signature: event.data.response.signature,
              publicKey: event.data.response.publicKey,
              nonce: event.data.response.nonce,
            });
          } else {
            reject(new Error(event.data.response.error || 'Signing failed'));
          }
        }
      };

      window.addEventListener('message', handler);
    });
  }
}

// Initialize provider
window.rustchain = new RustChainProvider();

// Emit event for dApps to detect
window.dispatchEvent(new Event('rustchain#initialized'));

console.log('RustChain Wallet provider ready! Access via window.rustchain');
