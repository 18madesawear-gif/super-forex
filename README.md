# Super Forex - Asisten Trading AI

Alat analisis trading forex lengkap dengan AI, TradingView chart, news real-time, Telegram alerts, trade journal, dan backtesting!

## 🚀 Fitur Lengkap

### 1. **AI Chat Assistant** (Powered by OpenAI GPT)
- Analisa chart & indikator real-time
- Saran entry/exit point
- Tips risk management
- Strategi trading
- **Semua dalam Bahasa Indonesia!**

### 2. **TradingView Chart**
- Live chart dengan indikator lengkap
- Multi timeframe (5M, 15M, 30M, 1H, 4H, Daily)
- Multi pair (EUR/USD, GBP/USD, XAU/USD, BTC/USD)

### 3. **Trade Journal & History** ⭐ NEW!
- Catat semua trade (entry, exit, P/L)
- Track performance & statistik
- Win rate, profit factor, total profit
- Filter by pair & hasil
- Export trade history (coming soon)

### 4. **Backtesting Module** ⭐ NEW!
- Test strategi dengan data historis
- Kustomisasi parameter (RSI, MACD, MA Cross)
- Risk management simulation
- Equity curve visualization
- Statistik lengkap (Sharpe Ratio, Max Drawdown, dll)

### 5. **Telegram Alert System**
- Alert sinyal bullish/bearish
- Alert high impact news
- Customizable alert settings
- Real-time notification ke HP

### 6. **Real-time News + AI Analysis**
- Fetch news dari NewsAPI.org
- AI-generated summary per news (dalam Bahasa Indonesia)
- Impact analysis & trading ideas
- Affected pairs analysis

### 7. **Signal Analysis**
- Technical indicators (RSI, MACD, MA, Bollinger, Stochastic, Volume)
- Fundamental analysis dari news
- Combined AI recommendation

## ⚙️ Setup & Configuration

### API Keys Required:

1. **OpenAI API Key** (untuk AI chat & news summary)
   - Daftar di: https://platform.openai.com
   - Masukkan key di `app.js` → `CONFIG.OPENAI_API_KEY`

2. **News API Key**
   - NewsAPI: https://newsapi.org (free tier 100 requests/day)
   - Masukkan key di `app.js` → `CONFIG.NEWS_API_KEY`

3. **Telegram Bot** (untuk alert system)
   - Buat bot via @BotFather di Telegram
   - Dapatkan Bot Token
   - Dapatkan Chat ID via @userinfobot
   - Input via UI (ada form di Signal Panel)

## 📝 Cara Pakai

### Setup Awal:

1. **Edit API Keys di `app.js`:**
   ```javascript
   const CONFIG = {
       OPENAI_API_KEY: 'sk-...',  // Ganti dengan key kamu
       NEWS_API_KEY: '...',        // Ganti dengan key kamu
   };
   ```

2. **Buka `index.html`** di browser (Chrome/Firefox recommended)

### Menggunakan Fitur:

**Dashboard View:**
- Chat dengan AI untuk analisa market
- Klik "Lihat Chart" untuk TradingView
- Monitor news real-time di panel kanan
- Setup Telegram alert di panel Signal

**Trade Journal:**
- Klik tab "Jurnal Trade"
- Klik "Tambah Trade" untuk input trade
- Filter by pair atau hasil (win/loss)
- Monitor performance stats

**Backtesting:**
- Klik tab "Backtest"
- Setup parameter (pair, timeframe, periode, modal)
- Pilih strategi (RSI, MACD, MA)
- Klik "Jalankan Backtest"
- Lihat hasil & equity curve

### Connect Telegram:
- Klik panel "Telegram Alert"
- Masukkan Bot Token & Chat ID
- Klik "Connect"
- Test alert dengan tombol "Kirim Test Alert"

## 🔧 Troubleshooting

**CORS Error saat fetch news:**
- Gunakan CORS extension browser (Allow CORS)
- Atau deploy backend proxy sederhana
- Atau gunakan live server (Live Server VSCode extension)

**AI Chat tidak response:**
- Pastikan OpenAI API key valid
- Cek console browser (F12) untuk error
- Pastikan ada quota/credit di OpenAI account

**Telegram alert tidak terkirim:**
- Pastikan Bot Token benar (format: `123456:ABC-DEF...`)
- Pastikan Chat ID benar (format: `123456789`)
- Test bot dengan kirim message manual dulu

**Trade Journal tidak tersimpan:**
- Data disimpan di localStorage browser
- Jangan hapus browser data/cookies
- Untuk backup, export coming soon

## 📂 File Structure

```
super-forex-dashboard/
├── index.html      # Main UI (Dashboard + Journal + Backtest)
├── style.css       # Styles (dark theme)
├── app.js          # Main logic + API integrations
├── README.md       # Documentation (file ini)
├── CONFIG.md       # API Configuration guide
└── QUICKSTART.md   # Quick start tutorial
```

## 🎨 Screenshots

**Dashboard View:**
- AI Chat (kiri) + Signal Analysis + News (kanan)

**Trade Journal:**
- Stats overview + Trade list dengan filter

**Backtest Module:**
- Setup panel + Results dengan equity curve

## 🎯 Development Roadmap

- [x] TradingView Chart integration
- [x] AI Chat (OpenAI GPT-3.5)
- [x] Telegram Alert System
- [x] News API integration
- [x] AI News Summary
- [x] Bahasa Indonesia UI & AI
- [x] Trade Journal & History
- [x] Backtesting Module
- [ ] Export trade history (CSV/Excel)
- [ ] Advanced backtest (real historical data API)
- [ ] Portfolio analytics
- [ ] Multi-account support
- [ ] Backend for API proxy (avoid CORS)
- [ ] Mobile responsive design improvement
- [ ] Mobile app (React Native)

## 💡 Tips Trading

1. **Selalu gunakan Stop Loss** - Manage risk!
2. **Risk max 1-2% per trade** - Jangan serakah
3. **Backtest dulu sebelum live** - Test strategi di backtest module
4. **Catat semua trade** - Gunakan trade journal untuk improve
5. **Follow news** - High impact news bisa bikin market volatile
6. **Jangan trade saat emosi** - Tetap tenang & ikuti plan

## ⚠️ Disclaimer

**PENTING:**
- Ini adalah alat analisis trading, **BUKAN robot trading otomatis**
- Tidak ada eksekusi otomatis ke broker/MT5
- Alert hanya notifikasi, keputusan tetap di tangan trader
- Trading forex berisiko tinggi - bisa profit bisa loss
- Past performance tidak menjamin hasil di masa depan
- Gunakan dengan bijak & kelola risk dengan baik
- Creator tidak bertanggung jawab atas loss trading

## 📄 License

MIT License - Free to use & modify

Silakan fork, modify, dan distribute!

---

**Created with ❤️ for forex traders**

Butuh bantuan? Tanya AI di chat box! 🤖
