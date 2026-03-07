/**
 * RustChain Crypto Module
 * 
 * Implements:
 * - BIP39 mnemonic generation
 * - Ed25519 keypair derivation
 * - Address generation (RTC + SHA256(pubkey)[:40])
 * - AES-256-GCM encrypted keystore
 */

import * as bip39 from 'bip39';
import * as ed from '@noble/ed25519';
import { sha256 } from '@noble/hashes/sha256';
import { randomBytes } from '@noble/hashes/utils';

/**
 * Generate a new BIP39 mnemonic (24 words)
 * @returns {string} 24-word mnemonic phrase
 */
export function generateMnemonic() {
  return bip39.generateMnemonic(256); // 256 bits = 24 words
}

/**
 * Validate a mnemonic phrase
 * @param {string} mnemonic - The mnemonic to validate
 * @returns {boolean} True if valid
 */
export function validateMnemonic(mnemonic) {
  return bip39.validateMnemonic(mnemonic);
}

/**
 * Generate Ed25519 keypair from mnemonic
 * @param {string} mnemonic - BIP39 mnemonic
 * @returns {Object} { privateKey, publicKey, address }
 */
export async function generateKeypair(mnemonic) {
  if (!validateMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic');
  }

  // Derive seed from mnemonic
  const seed = await bip39.mnemonicToSeed(mnemonic);
  
  // Derive private key from seed (simplified - in production use proper derivation path)
  const privateKey = ed.utils.privateKeyFromSeed(seed.slice(0, 32));
  
  // Derive public key
  const publicKey = await ed.getPublicKey(privateKey);
  
  // Generate address: RTC + first 40 chars of SHA256(pubkey)
  const pubkeyHash = sha256(publicKey);
  const address = 'RTC' + Buffer.from(pubkeyHash).toString('hex').slice(0, 40).toUpperCase();
  
  return {
    privateKey: Buffer.from(privateKey).toString('hex'),
    publicKey: Buffer.from(publicKey).toString('hex'),
    address,
  };
}

/**
 * Import wallet from private key
 * @param {string} privateKeyHex - Private key in hex format
 * @returns {Object} { publicKey, address }
 */
export async function importFromPrivateKey(privateKeyHex) {
  const privateKey = Buffer.from(privateKeyHex, 'hex');
  const publicKey = await ed.getPublicKey(privateKey);
  const pubkeyHash = sha256(publicKey);
  const address = 'RTC' + Buffer.from(pubkeyHash).toString('hex').slice(0, 40).toUpperCase();
  
  return {
    publicKey: Buffer.from(publicKey).toString('hex'),
    address,
  };
}

/**
 * Import wallet from mnemonic
 * @param {string} mnemonic - BIP39 mnemonic
 * @returns {Object} { privateKey, publicKey, address }
 */
export async function importFromMnemonic(mnemonic) {
  return generateKeypair(mnemonic);
}

/**
 * Sign a message with private key
 * @param {string} message - Message to sign
 * @param {string} privateKeyHex - Private key in hex
 * @returns {string} Signature in hex
 */
export async function signMessage(message, privateKeyHex) {
  const privateKey = Buffer.from(privateKeyHex, 'hex');
  const messageBytes = new TextEncoder().encode(message);
  const signature = await ed.sign(messageBytes, privateKey);
  return Buffer.from(signature).toString('hex');
}

/**
 * Verify a signature
 * @param {string} message - Original message
 * @param {string} signature - Signature in hex
 * @param {string} publicKeyHex - Public key in hex
 * @returns {boolean} True if valid
 */
export async function verifySignature(message, signature, publicKeyHex) {
  const signatureBytes = Buffer.from(signature, 'hex');
  const publicKey = Buffer.from(publicKeyHex, 'hex');
  const messageBytes = new TextEncoder().encode(message);
  
  try {
    return await ed.verify(signatureBytes, messageBytes, publicKey);
  } catch {
    return false;
  }
}

/**
 * Generate RTC address from public key
 * @param {Uint8Array} publicKey - Ed25519 public key
 * @returns {string} RTC address
 */
export function generateAddress(publicKey) {
  const pubkeyHash = sha256(publicKey);
  return 'RTC' + Buffer.from(pubkeyHash).toString('hex').slice(0, 40).toUpperCase();
}
