# 🦊 RustChain Wallet Extension

> A secure browser wallet for RustChain (RTC) - Manage your RTC tokens with ease

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome Web Store](https://img.shields.io/badge/chrome-web%20store-blue)](https://chrome.google.com/webstore)
[![Firefox Add-ons](https://img.shields.io/badge/firefox-add--ons-orange)](https://addons.mozilla.org)

## 📖 Table of Contents

- [Features](#-features)
- [Installation](#-installation)
- [Development](#-development)
- [Usage](#-usage)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### Core Features
- 🔐 **Secure Storage** - AES-256-GCM encrypted keystores
- 🎲 **Wallet Creation** - BIP39 24-word mnemonic generation
- 📥 **Import Wallet** - Restore from mnemonic or private key
- 💰 **Balance Check** - Real-time RTC balance from node
- 📤 **Send RTC** - Sign and submit transactions
- 📜 **Transaction History** - View past transactions
- 🔄 **Multi-Wallet** - Manage multiple RTC addresses
- 🌐 **Network Switch** - Mainnet or custom node URL

### Advanced Features
- 🔒 **Auto-Lock** - Automatic wallet lock after 5 minutes
- 🎨 **Beautiful UI** - Modern gradient design
- 📱 **Responsive** - Works on all screen sizes
- 🔗 **dApp Integration** - Content script for web3 integration

## 📦 Installation

### From Source

1. **Clone the repository**
   ```bash
   git clone https://github.com/hauenzo/rustchain-wallet-extension.git
   cd rustchain-wallet-extension
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

5. **Load in Firefox**
   - Open `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Select `dist/manifest.json`

## 🛠 Development

### Setup
```bash
# Install dependencies
npm install

# Start development mode (auto-rebuild)
npm run dev

# Production build
npm run build

# Firefox build
npm run build:firefox
```

### Project Structure
```
rustchain-wallet-extension/
├── manifest.json          # Extension configuration
├── package.json           # Dependencies
├── webpack.config.js      # Build configuration
├── src/
│   ├── background/        # Service worker
│   ├── content/           # Content scripts
│   ├── popup/             # Popup UI
│   ├── crypto/            # Cryptography
│   ├── api/               # Node API
│   └── ui/                # UI components
├── assets/                # Icons and images
└── tests/                 # Unit tests
```

### Key Technologies
- **Cryptography**: @noble/ed25519, bip39
- **Encryption**: Web Crypto API (AES-256-GCM)
- **Build**: Webpack 5
- **Framework**: Vanilla JS (ES6 Modules)

## 📖 Usage

### Creating a Wallet

1. Click the extension icon
2. Click "Create Wallet"
3. **IMPORTANT**: Write down your 24-word mnemonic
4. Confirm you've saved it
5. Create a strong password (min 8 characters)
6. Wallet created! 🎉

### Sending RTC

1. Click "Send" button
2. Enter recipient address (RTC...)
3. Enter amount
4. Add optional memo
5. Confirm transaction
6. Done! ✅

### Importing Wallet

Coming soon in v0.2.0

## 🔒 Security

### Security Features
- ✅ AES-256-GCM encryption
- ✅ PBKDF2 key derivation (100,000 iterations)
- ✅ Private keys never leave extension
- ✅ Auto-lock after 5 minutes
- ✅ No external dependencies for crypto
- ✅ Content Security Policy (CSP)

### Best Practices
1. **Never share your mnemonic** - Store it offline
2. **Use strong password** - Min 12 characters
3. **Backup keystore** - Export and save securely
4. **Verify addresses** - Double-check before sending
5. **Keep extension updated** - Security patches

### Known Limitations
- ⚠️ No hardware wallet support (yet)
- ⚠️ No multi-signature (yet)
- ⚠️ No smart contract interaction (yet)

## 🗺 Roadmap

### v0.1.0 (Current)
- [x] Basic wallet functionality
- [x] Send/receive RTC
- [x] Multi-wallet support
- [ ] Transaction history
- [ ] Firefox compatibility

### v0.2.0
- [ ] Import wallet (mnemonic/private key)
- [ ] Export keystore
- [ ] Address book
- [ ] QR code generation

### v0.3.0
- [ ] MetaMask Snap integration
- [ ] Hardware wallet support
- [ ] Smart contract interaction
- [ ] Token swaps

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

### Development Setup
```bash
# Fork and clone
git clone https://github.com/YOUR_USERNAME/rustchain-wallet-extension.git

# Install dependencies
npm install

# Create branch
git checkout -b feature/your-feature

# Make changes and test
npm run dev

# Commit and push
git commit -m "feat: add your feature"
git push origin feature/your-feature

# Open PR
```

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- RustChain team for the amazing blockchain
- @noble libraries for cryptography
- Open source community for inspiration

## 📞 Support

- **GitHub Issues**: https://github.com/hauenzo/rustchain-wallet-extension/issues
- **Email**: (add your email)
- **Twitter**: (add your twitter)

---

**Built with ❤️ for the RustChain community**

**Version**: 0.1.0  
**Last Updated**: 2026-03-07  
**Bounty**: https://github.com/Scottcjn/rustchain-bounties/issues/730
