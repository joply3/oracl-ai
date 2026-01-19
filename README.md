# 🎮 ORACL Trencher

A cryptocurrency trading dashboard with slime evolution system and KOL tracking integration.

## ⚡ Features

- **Real-time Dashboard** - Monitor trades, PnL, win rates
- **Slime Evolution** - Your bot mascot evolves as you trade (5 stages, 6 emotions)
- **KOL Integration** - Track Key Opinion Leader wallets (optional backend)
- **Password Protected Settings** - Admin-only access to configuration
- **PWA Support** - Install as mobile app, works offline
- **Dark Theme** - Professional trading interface

## 🔒 Security Notice

**⚠️ This is a frontend-only demo dashboard. DO NOT use real private keys!**

- Settings are password-protected (client-side only)
- All data stored in browser localStorage
- No backend - purely for visualization/monitoring
- Not suitable for actual trading with real funds

**For production use:**
- Keep this as a monitoring dashboard only
- Store real keys on secure local machines
- Never commit sensitive credentials to GitHub

## 🚀 Quick Start

### Local Testing:
1. Download the files
2. Run `RUN.bat` (Windows) or start local server
3. Open browser to `http://localhost:8000`

### Deploy to GitHub Pages:
1. Set your admin password in `app/password-protect.js`
2. Create GitHub repository
3. Push all files
4. Enable GitHub Pages in repository settings
5. Visit `https://YOUR-USERNAME.github.io/REPO-NAME/`

**See `GITHUB_DEPLOYMENT.md` for detailed instructions.**

## 📱 Mobile App

After deploying:
1. Visit site on mobile browser
2. Add to home screen
3. Works like native app (offline support)

## 🎨 What's Included

**Core Files:**
- `index.html` - Main dashboard
- `app/app.js` - Trading logic & slime evolution
- `app/styles-optimized.css` - Dark theme styling
- `app/password-protect.js` - Settings protection
- `app/kol-backend.js` - Optional KOL tracking
- `app/slime.png` - Mascot image

**Configuration:**
- `manifest.json` - PWA config
- `service-worker.js` - Offline support
- `.gitignore` - Protect sensitive files

## 🔐 Password Protection

Click the ⚙ settings icon → Enter admin password → Access settings

**Default password:** `your-secret-password-here`

**⚠️ CHANGE THIS before deploying!** Edit `app/password-protect.js`

## 🎮 Slime Evolution System

Your trading bot has a live mascot that evolves:

**Stages:** BLOB → HATCHLING → RUNNER → HUNTER → APEX  
**Emotions:** CHILL, LOCKED IN, HYPE, CONFUSED, WORRIED, ANGRY

Earns XP from trades, levels up, and evolves!

## 🎯 KOL Backend (Optional)

Connect to a KOL tracking server:
1. Open Settings → KOL Tracking
2. Enter backend URL
3. Test connection
4. Automatically polls for trading signals

**Works without backend** - shows "Disconnected" gracefully

## 📊 Tech Stack

- Pure HTML/CSS/JavaScript
- No build tools required
- Service Worker for offline support
- localStorage for persistence
- WebP images for performance

## ⚖️ License

Personal use only. Not licensed for commercial trading.

## 🙏 Credits

Built with Claude AI assistance
