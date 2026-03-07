/**
 * RustChain API Client
 * 
 * Interfaces with RustChain node API:
 * - Balance query
 * - Transaction submission
 * - Transaction history
 */

const DEFAULT_NODE_URL = 'https://50.28.86.131';

/**
 * Get RTC balance for an address
 * @param {string} address - RTC address
 * @param {string} nodeUrl - Node URL (optional)
 * @returns {Promise<Object>} { balance, address }
 */
export async function getBalance(address, nodeUrl = DEFAULT_NODE_URL) {
  try {
    const response = await fetch(`${nodeUrl}/wallet/balance?miner_id=${address}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      balance: data.balance || 0,
      address,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Error fetching balance:', error);
    throw error;
  }
}

/**
 * Submit a signed transaction
 * @param {Object} transaction - Transaction data
 * @param {string} nodeUrl - Node URL (optional)
 * @returns {Promise<Object>} Transaction result
 */
export async function submitTransaction(transaction, nodeUrl = DEFAULT_NODE_URL) {
  try {
    const response = await fetch(`${nodeUrl}/wallet/transfer/signed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transaction),
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP ${response.status}: ${error}`);
    }
    
    const result = await response.json();
    return {
      success: true,
      txHash: result.tx_hash || result.hash,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Error submitting transaction:', error);
    throw error;
  }
}

/**
 * Get transaction history for an address
 * @param {string} address - RTC address
 * @param {number} limit - Max transactions to return
 * @param {string} nodeUrl - Node URL (optional)
 * @returns {Promise<Array>} Transaction list
 */
export async function getTransactionHistory(address, limit = 20, nodeUrl = DEFAULT_NODE_URL) {
  try {
    // Note: Adjust endpoint based on actual API
    const response = await fetch(`${nodeUrl}/wallet/transactions?address=${address}&limit=${limit}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.transactions || [];
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    // Return empty array if endpoint doesn't exist yet
    return [];
  }
}

/**
 * Get node health status
 * @param {string} nodeUrl - Node URL (optional)
 * @returns {Promise<Object>} Node status
 */
export async function getNodeHealth(nodeUrl = DEFAULT_NODE_URL) {
  try {
    const response = await fetch(`${nodeUrl}/health`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      status: 'healthy',
      node: nodeUrl,
      timestamp: Date.now(),
      ...data,
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      node: nodeUrl,
      error: error.message,
      timestamp: Date.now(),
    };
  }
}

/**
 * Create a signed transaction
 * @param {Object} params - Transaction parameters
 * @returns {Object} Signed transaction ready for submission
 */
export function createTransaction({
  fromAddress,
  toAddress,
  amount,
  memo = '',
  nonce,
  signature,
  publicKey,
}) {
  return {
    from_address: fromAddress,
    to_address: toAddress,
    amount_rtc: amount,
    memo,
    nonce: nonce || Date.now(),
    signature,
    public_key: publicKey,
  };
}

/**
 * Validate RTC address format
 * @param {string} address - Address to validate
 * @returns {boolean} True if valid format
 */
export function validateAddress(address) {
  // RTC + 40 hex characters
  const regex = /^RTC[a-fA-F0-9]{40}$/;
  return regex.test(address);
}

/**
 * Format RTC amount with proper decimals
 * @param {number} amount - Amount in RTC
 * @returns {string} Formatted amount
 */
export function formatAmount(amount) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  }).format(amount);
}
