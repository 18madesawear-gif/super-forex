# 🚀 Quick Start Guide - Super Forex AI Assistant

## ⚡ Setup dalam 5 Menit

### Step 1: Buka Project
```bash
cd super-forex-dashboard
```

### Step 2: Edit API Keys
Buka file `app.js` dengan text editor, cari baris ini (line 8-10):

```javascript
const CONFIG = {
    OPENAI_API_KEY: '', // Ganti dengan key kamu
    NEWS_API_KEY: '',   // Ganti dengan key kamu
};
```

Ganti dengan API key kamu:

```javascript
const CONFIG = {
    OPENAI_API_KEY: 'sk-proj-abc123...', // Dari https://platform.openai.com
    NEWS_API_KEY: 'def456...',            // Dari https://newsapi.org
};
```

### Step 3: Buka di Browser
Double-click file `index.html` atau:
```bash
# Atau gunakan web server
python -m http.server 8000
# Lalu buka: http://localhost:8000
```

### Step 4: Setup Telegram (Opsional)
1. Buka Telegram, cari `@BotFather`
2. Kirim `/newbot` dan ikuti instruksi
3. Copy **Bot Token** (format: `123456:ABCdef...`)
4. Cari `@userinfobot`, kirim pesan untuk dapat **Chat ID**
5. Di aplikasi, scroll ke panel "Telegram Alert"
6. Paste Bot Token dan Chat ID
7. Klik "Connect"
8. Test dengan "Send Test Alert"

---

## ✅ Testing Checklist

Setelah setup, test ini:

- [ ] **Buka index.html** → Tampilan muncul sempurna
- [ ] **Klik "Show Chart"** → TradingView chart loading
- [ ] **Chat dengan AI** → Response dari OpenAI
- [ ] **News Panel** → Berita ter-load dari NewsAPI
- [ ] **AI Summary** → Setiap news ada summary dari AI
- [ ] **Telegram Alert** → Status "Connected" & test alert terkirim
- [ ] **Switch Pair** → Chart & indicators update

---

## 🎯 Cara Pakai

### Chat dengan AI:
```
You: "Gimana sinyal EUR/USD sekarang?"
AI: "Berdasarkan analisis teknikal saat ini..."
```

```
You: "Kapan waktu yang bagus untuk entry?"
AI: "Untuk EUR/USD, saran entry point..."
```

```
You: "Analisa berita Fed terbaru"
AI: "Dari berita Fed yang dirilis..."
```

### Melihat Chart:
1. Klik tombol "Show Chart" di header
2. Chart TradingView full muncul
3. Bisa ganti pair dari tombol header
4. Close dengan tombol X atau klik di luar modal

### Alert ke Telegram:
- Auto-alert saat sinyal bullish/bearish
- Auto-alert saat high impact news
- Bisa disable di checkbox settings

---

## 🐛 Troubleshooting

### "CORS Error" saat fetch news:
**Fix 1:** Install browser extension "Allow CORS"
**Fix 2:** Gunakan CORS proxy:
```javascript
// Edit di app.js, function fetchNews()
const proxyUrl = 'https://corsproxy.io/?';
const url = proxyUrl + encodeURIComponent(`${CONFIG.NEWS_API_URL}?...`);
```

### AI tidak response:
- Cek API key valid (sk-proj-...)
- Cek console browser (F12) untuk error
- Pastikan ada credit di OpenAI account

### Telegram tidak connect:
- Cek Bot Token format benar (angka:huruf)
- Cek Chat ID format benar (angka saja)
- Sudah start chat dengan bot?
- Test manual: `https://api.telegram.org/bot<TOKEN>/getMe`

### Chart tidak muncul:
- Pastikan koneksi internet aktif
- Cek console browser untuk error
- Coba reload page (Ctrl+R)

---

## 💡 Tips & Best Practices

### Hemat Quota API:
- **OpenAI:** Gunakan GPT-3.5-turbo (lebih murah)
- **News API:** Cache news di localStorage
- **Telegram:** Rate limit 30 msg/second

### Keamanan:
- Jangan commit API key ke Git!
- Gunakan `.env` file untuk production
- Add `app.js` atau `config.js` ke `.gitignore`

### Performance:
- News auto-refresh tiap 5 menit
- AI chat history dibatasi 10 messages
- Chart lazy load (hanya saat dibuka)

---

## 📚 Dokumentasi Lengkap

- **Setup Detail:** Baca `CONFIG.md`
- **Fitur Lengkap:** Baca `README.md`
- **API Docs:**
  - OpenAI: https://platform.openai.com/docs
  - NewsAPI: https://newsapi.org/docs
  - Telegram: https://core.telegram.org/bots/api

---

## 🆘 Butuh Bantuan?

Cek file-file ini:
- `README.md` - Overview & features
- `CONFIG.md` - Setup API keys detail
- `QUICKSTART.md` - Ini file yang kamu baca sekarang

**Happy Trading! 🚀📈**
