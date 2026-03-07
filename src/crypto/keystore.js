/**
 * Keystore Module
 * 
 * Implements AES-256-GCM encrypted keystore for secure wallet storage
 * - PBKDF2 key derivation (100,000 iterations)
 * - AES-256-GCM encryption
 * - Password verification
 */

import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { randomBytes } from '@noble/hashes/utils';

const ITERATIONS = 100000;
const KEY_LENGTH = 32; // 256 bits
const SALT_LENGTH = 32;
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 16; // 128 bits

/**
 * Derive encryption key from password using PBKDF2
 * @param {string} password - User password
 * @param {Uint8Array} salt - Random salt
 * @returns {Promise<Uint8Array>} Derived key
 */
async function deriveKey(password, salt) {
  const passwordBytes = new TextEncoder().encode(password);
  const key = await pbkdf2(sha256, passwordBytes, salt, {
    c: ITERATIONS,
    dkLen: KEY_LENGTH,
  });
  return key;
}

/**
 * Encrypt wallet data with password
 * @param {Object} walletData - { privateKey, publicKey, address, mnemonic }
 * @param {string} password - User password
 * @returns {Promise<Object>} Encrypted keystore
 */
export async function encryptKeystore(walletData, password) {
  const salt = randomBytes(SALT_LENGTH);
  const iv = randomBytes(IV_LENGTH);
  
  const key = await deriveKey(password, salt);
  
  // Serialize wallet data
  const data = JSON.stringify(walletData);
  const dataBytes = new TextEncoder().encode(data);
  
  // Use Web Crypto API for AES-GCM encryption
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );
  
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, tagLength: TAG_LENGTH * 8 },
    cryptoKey,
    dataBytes
  );
  
  return {
    version: 1,
    crypto: {
      cipher: 'aes-256-gcm',
      ciphertext: Buffer.from(encrypted).toString('hex'),
      cipherparams: {
        iv: Buffer.from(iv).toString('hex'),
      },
      kdf: 'pbkdf2',
      kdfparams: {
        prf: 'hmac-sha256',
        c: ITERATIONS,
        dklen: KEY_LENGTH,
        salt: Buffer.from(salt).toString('hex'),
      },
    },
    address: walletData.address,
    publicKey: walletData.publicKey,
  };
}

/**
 * Decrypt keystore with password
 * @param {Object} keystore - Encrypted keystore
 * @param {string} password - User password
 * @returns {Promise<Object>} Decrypted wallet data
 */
export async function decryptKeystore(keystore, password) {
  const { crypto: cryptoParams } = keystore;
  
  // Parse parameters
  const salt = Buffer.from(cryptoParams.kdfparams.salt, 'hex');
  const iv = Buffer.from(cryptoParams.cipherparams.iv, 'hex');
  const ciphertext = Buffer.from(cryptoParams.ciphertext, 'hex');
  
  // Derive key
  const key = await deriveKey(password, salt);
  
  // Import key for decryption
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );
  
  // Decrypt
  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, tagLength: TAG_LENGTH * 8 },
      cryptoKey,
      ciphertext
    );
    
    const data = new TextDecoder().decode(decrypted);
    return JSON.parse(data);
  } catch (error) {
    throw new Error('Invalid password or corrupted keystore');
  }
}

/**
 * Verify password without decrypting full keystore
 * @param {Object} keystore - Encrypted keystore
 * @param {string} password - User password
 * @returns {Promise<boolean>} True if password is correct
 */
export async function verifyPassword(keystore, password) {
  try {
    await decryptKeystore(keystore, password);
    return true;
  } catch {
    return false;
  }
}

/**
 * Create a new encrypted keystore from mnemonic
 * @param {string} mnemonic - BIP39 mnemonic
 * @param {string} password - User password
 * @param {Function} generateKeypairFn - Key generation function
 * @returns {Promise<Object>} Encrypted keystore
 */
export async function createKeystore(mnemonic, password, generateKeypairFn) {
  // Generate wallet data
  const walletData = await generateKeypairFn(mnemonic);
  
  // Add mnemonic to wallet data (for backup)
  walletData.mnemonic = mnemonic;
  
  // Encrypt
  return encryptKeystore(walletData, password);
}
