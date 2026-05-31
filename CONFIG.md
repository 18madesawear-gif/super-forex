# 🔧 Configuration Guide - Super Forex AI Assistant

## 📝 Setup Instructions

### 1. OpenAI API Key (untuk AI Chat)

**Cara Daftar:**
1. Buka https://platform.openai.com
2. Sign up / Login
3. Pergi ke https://platform.openai.com/api-keys
4. Klik "Create new secret key"
5. Copy API key (format: `sk-...`)
6. Paste di `app.js` baris 8:
   ```javascript
   OPENAI_API_KEY: 'sk-YOUR_KEY_HERE'
   ```

**Harga:**
- GPT-3.5-turbo: ~$0.002 per 1000 tokens (sangat murah)
- GPT-4: ~$0.03 per 1000 tokens
- Free tier: $5 credit untuk user baru

---

### 2. News API Key (untuk Real-time News)

**Pilihan 1: NewsAPI.org (Recommended - Free)**
1. Buka https://newsapi.org
2. Sign up gratis
3. Verifikasi email
4. Copy API key dari dashboard
5. Paste di `app.js` baris 9:
   ```javascript
   NEWS_API_KEY: 'YOUR_NEWSAPI_KEY_HERE'
   ```

**Limit Free Plan:**
- 100 requests per hari
- News delay 24 jam (live news butuh paid plan)

**Pilihan 2: Alpha Vantage (Alternative)**
1. Buka https://www.alphavantage.co/support/#api-key
2. Sign up gratis
3. Copy API key
4. Ganti URL di `app.js` function `fetchNews()` ke:
   ```javascript
   const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=FOREX:USD&apikey=${CONFIG.NEWS_API_KEY}`;
   ```

---

### 3. Telegram Bot (untuk Alert System)

**Cara Setup Bot:**

1. **Buat Bot:**
   - Buka Telegram
   - Search `@BotFather`
   - Kirim command: `/newbot`
   - Ikuti instruksi (nama bot, username)
   - Copy **Bot Token** (format: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`)

2. **Dapatkan Chat ID:**
   - Search `@userinfobot` di Telegram
   - Start chat
   - Bot akan kirim Chat ID kamu (format: `123456789`)

3. **Connect via UI:**
   - Buka aplikasi Super Forex
   - Scroll ke "Telegram Alert" panel
   - Masukkan Bot Token
   - Masukkan Chat ID
   - Klik "Connect"
   - Test dengan "Send Test Alert"

**Tips:**
- Pastikan kamu sudah start chat dengan bot kamu sendiri dulu (kirim `/start`)
- Chat ID bisa juga didapat dari: https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates

---

## 🚨 Troubleshooting

### CORS Error saat Fetch News:
**Problem:** Browser block request ke News API
**Solution:**
1. Gunakan browser extension "Allow CORS"
2. Atau deploy simple proxy server (Node.js Express)
3. Atau gunakan Cloudflare Workers sebagai proxy

**Quick Fix - CORS Proxy:**
```javascript
// Di app.js, ganti fetch URL jadi:
const proxyUrl = 'https://corsproxy.io/?';
const apiUrl = `https://newsapi.org/v2/everything?q=forex&apiKey=${CONFIG.NEWS_API_KEY}`;
const response = await fetch(proxyUrl + encodeURIComponent(apiUrl));
```

### AI Chat Tidak Response:
- ✅ Cek API key valid
- ✅ Cek console browser (F12) untuk error
- ✅ Pastikan ada quota/credit di OpenAI account
- ✅ Cek network tab di browser DevTools

### Telegram Alert Gagal:
- ✅ Bot Token benar?
- ✅ Chat ID benar?
- ✅ Sudah start chat dengan bot?
- ✅ Test manual: `https://api.telegram.org/bot<TOKEN>/sendMessage?chat_id=<CHAT_ID>&text=test`

---

## 💡 Best Practices

1. **Jangan expose API key di public repository!**
   - Gunakan `.env` file atau environment variables
   - Add `config.js` ke `.gitignore`

2. **Rate Limiting:**
   - OpenAI: Max 3 requests per minute (tier 1)
   - NewsAPI: Max 100 requests per day (free)
   - Implement caching untuk news (refresh tiap 5-10 menit aja)

3. **Cost Optimization:**
   - Gunakan GPT-3.5-turbo (lebih murah, cepat)
   - Limit conversation history (max 10 messages)
   - Cache news data di localStorage

---

## 📊 Testing Checklist

- [ ] OpenAI API key configured & tested
- [ ] News API key configured & tested
- [ ] Telegram bot connected & test alert sent
- [ ] TradingView chart loading correctly
- [ ] AI chat responding to queries
- [ ] News refreshing & AI summary generating
- [ ] Signal analysis updating on pair change
- [ ] Telegram alerts triggered on signal/news

---

## 🔐 Security Notes

**NEVER commit API keys to Git!**

Create `.env` or `config.js`:
```javascript
// config.js (add to .gitignore)
export const CONFIG = {
    OPENAI_API_KEY: 'sk-...',
    NEWS_API_KEY: '...',
};
```

Then import:
```javascript
// app.js
import { CONFIG } from './config.js';
```

---

Butuh bantuan? Check dokumentasi lengkap di README.md
