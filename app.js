// =====================================================
// SUPER FOREX - AI Trading Assistant
// TradingView + OpenAI + News API + Telegram Alerts
// =====================================================

// ===== CONFIGURATION - EDIT INI! =====
const CONFIG = {
    // OpenAI API Key (untuk AI chat)
    OPENAI_API_KEY: '', // Ganti dengan key dari https://platform.openai.com
    
    // News API Key (pilih salah satu)
    NEWS_API_KEY: '', // Ganti dengan key dari https://newsapi.org
    
    // Telegram Config (akan diisi via UI)
    TELEGRAM_BOT_TOKEN: localStorage.getItem('telegram_bot_token') || '',
    TELEGRAM_CHAT_ID: localStorage.getItem('telegram_chat_id') || '',
    
    // API URLs
    OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
    NEWS_API_URL: 'https://newsapi.org/v2/everything',
    TELEGRAM_API_URL: 'https://api.telegram.org',
};

// ===== Global State =====
const state = {
    currentSymbol: 'EURUSD',
    currentPair: 'EUR/USD',
    messages: [],
    newsData: [],
    telegramConnected: false,
    chartWidget: null,
    lastSignal: null,
    currentView: 'dashboard', // dashboard, journal, backtest
    trades: JSON.parse(localStorage.getItem('forex_trades')) || [],
};

// ===== Initialize on DOM Load =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Super Forex AI Assistant - Initializing...');
    
    // Initialize all modules
    initNavigation();
    initPairButtons();
    initChartModal();
    initChatInput();
    initClearChat();
    initTelegramSetup();
    initNewsPanel();
    initJournal();
    initBacktest();
    
    // Check Telegram connection
    checkTelegramConnection();
    
    // Load initial news
    fetchNews();
    
    // Auto-refresh news every 5 minutes
    setInterval(fetchNews, 300000);
    
    console.log('✅ All modules loaded!');
    console.log('⚠️ Jangan lupa setup API keys di app.js!');
});

// ===== Navigation between views =====
function initNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    
    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetView = tab.dataset.tab;
            switchView(targetView);
            
            // Update active tab
            navTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });
}

function switchView(view) {
    state.currentView = view;
    
    // Hide all views
    document.getElementById('dashboardView').classList.add('hidden');
    document.getElementById('journalView').classList.add('hidden');
    document.getElementById('backtestView').classList.add('hidden');
    
    // Show target view
    if (view === 'dashboard') {
        document.getElementById('dashboardView').classList.remove('hidden');
    } else if (view === 'journal') {
        document.getElementById('journalView').classList.remove('hidden');
        renderJournal();
    } else if (view === 'backtest') {
        document.getElementById('backtestView').classList.remove('hidden');
    }
}


// ===== Pair Selection =====
function initPairButtons() {
    const pairButtons = document.querySelectorAll('.pair-btn');
    
    pairButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            pairButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            state.currentSymbol = btn.dataset.symbol;
            state.currentPair = btn.textContent.trim();
            
            // Update chart if open
            if (state.chartWidget) {
                updateChart();
            }
            
            // Update current pair display
            const currentPairEl = document.getElementById('currentPair');
            if (currentPairEl) {
                currentPairEl.textContent = state.currentPair;
            }
            
            // Update signal analysis
            updateSignalAnalysis();
            
            // AI message
            addAIMessage(`Switching to ${state.currentPair}. Analyzing...`);
        });
    });
}


// ===== TradingView Chart Modal =====
function initChartModal() {
    const btnChartToggle = document.getElementById('btnChartToggle');
    const btnCloseChart = document.getElementById('btnCloseChart');
    const chartModal = document.getElementById('chartModal');
    
    btnChartToggle.addEventListener('click', () => {
        chartModal.classList.add('active');
        if (!state.chartWidget) {
            initTradingViewChart();
        }
    });
    
    btnCloseChart.addEventListener('click', () => {
        chartModal.classList.remove('active');
    });
    
    // Close on outside click
    chartModal.addEventListener('click', (e) => {
        if (e.target === chartModal) {
            chartModal.classList.remove('active');
        }
    });
}

function initTradingViewChart() {
    const symbolMap = {
        'EURUSD': 'FX:EURUSD',
        'GBPUSD': 'FX:GBPUSD',
        'XAUUSD': 'OANDA:XAUUSD',
        'BTCUSD': 'BINANCE:BTCUSDT'
    };
    
    state.chartWidget = new TradingView.widget({
        "autosize": true,
        "symbol": symbolMap[state.currentSymbol] || "FX:EURUSD",
        "interval": "15",
        "timezone": "Asia/Jakarta",
        "theme": "dark",
        "style": "1",
        "locale": "en",
        "toolbar_bg": "#0f1321",
        "enable_publishing": false,
        "allow_symbol_change": true,
        "container_id": "tradingview_chart",
        "backgroundColor": "#0f1321",
        "gridColor": "#1e293b",
        "withdateranges": true,
        "hide_top_toolbar": false,
        "hide_legend": false,
        "save_image": true,
        "studies": [
            "MASimple@tv-basicstudies",
            "MAExp@tv-basicstudies",
            "RSI@tv-basicstudies",
            "MACD@tv-basicstudies",
            "BB@tv-basicstudies"
        ],
        "show_popup_button": true,
        "popup_width": "1000",
        "popup_height": "650"
    });
}

function updateChart() {
    // Chart update handled by TradingView widget internally
    // Re-create widget for symbol change
    if (state.chartWidget) {
        document.getElementById('tradingview_chart').innerHTML = '';
        initTradingViewChart();
    }
}

// ===== Chat Input & AI Integration =====
function initChatInput() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendChat');
    
    async function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;
        
        addUserMessage(message);
        chatInput.value = '';
        
        // Check if OpenAI key configured
        if (!CONFIG.OPENAI_API_KEY) {
            addAIMessage('⚠️ <strong>OpenAI API key belum dikonfigurasi!</strong><br>Edit file <code>app.js</code> dan masukkan API key kamu di line 8.<br><br>Daftar di: <a href="https://platform.openai.com" target="_blank">https://platform.openai.com</a>');
            return;
        }
        
        // Call OpenAI API
        try {
            const aiResponse = await callOpenAI(message);
            addAIMessage(aiResponse);
        } catch (error) {
            console.error('OpenAI Error:', error);
            addAIMessage(`❌ Error: ${error.message}<br><br>Pastikan API key valid dan ada quota.`);
        }
    }
    
    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

async function callOpenAI(userMessage) {
    // Build context with current market data
    const context = `Current pair: ${state.currentPair}
Technical Signal: BULLISH (RSI: 72.5, MACD: Bullish, MA: Golden Cross)
Fundamental Signal: BEARISH (Fed dovish stance)

User question: ${userMessage}`;

    const response = await fetch(CONFIG.OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'Kamu adalah asisten trading forex profesional. Berikan saran trading yang jelas dan actionable dengan risk management. Selalu sertakan level entry/exit dan stop loss saat menyarankan trade. Jawab dalam Bahasa Indonesia yang natural dan mudah dipahami.'
                },
                {
                    role: 'user',
                    content: context
                }
            ],
            max_tokens: 500,
            temperature: 0.7
        })
    });
    
    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
}


// ===== Chat Message Functions =====
function addUserMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-user"></i>
        </div>
        <div class="message-content">
            <div class="message-text">${escapeHtml(text)}</div>
            <span class="message-time">${getCurrentTime()}</span>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addAIMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <div class="message-text">${text}</div>
            <span class="message-time">${getCurrentTime()}</span>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function initClearChat() {
    const clearBtn = document.getElementById('clearChat');
    clearBtn.addEventListener('click', () => {
        const chatMessages = document.getElementById('chatMessages');
        const firstMessage = chatMessages.querySelector('.message.ai');
        chatMessages.innerHTML = '';
        if (firstMessage) {
            chatMessages.appendChild(firstMessage.cloneNode(true));
        }
    });
}

// ===== News API Integration =====
function initNewsPanel() {
    const btnRefreshNews = document.getElementById('btnRefreshNews');
    btnRefreshNews.addEventListener('click', fetchNews);
}

async function fetchNews() {
    const newsList = document.getElementById('newsList');
    newsList.innerHTML = '<div class="loading-news"><i class="fas fa-spinner fa-spin"></i><span>Loading news...</span></div>';
    
    if (!CONFIG.NEWS_API_KEY) {
        newsList.innerHTML = `
            <div class="news-error">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>News API Key Belum Dikonfigurasi</h3>
                <p>Edit file <code>app.js</code> line 9 dan masukkan API key dari <a href="https://newsapi.org" target="_blank">NewsAPI.org</a></p>
            </div>
        `;
        return;
    }
    
    try {
        const url = `${CONFIG.NEWS_API_URL}?q=forex OR fed OR ecb OR "central bank"&sortBy=publishedAt&language=en&apiKey=${CONFIG.NEWS_API_KEY}`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'error') {
            throw new Error(data.message);
        }
        
        displayNews(data.articles.slice(0, 5));
        
    } catch (error) {
        console.error('News API Error:', error);
        newsList.innerHTML = `
            <div class="news-error">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error Loading News</h3>
                <p>${error.message}</p>
                <small>Tip: Jika CORS error, gunakan CORS proxy atau browser extension</small>
            </div>
        `;
    }
}

async function displayNews(articles) {
    const newsList = document.getElementById('newsList');
    newsList.innerHTML = '';
    
    for (const article of articles) {
        const impactLevel = determineImpact(article);
        const timeAgo = getTimeAgo(article.publishedAt);
        
        // Generate AI summary (if OpenAI configured)
        let aiSummary = '<p><i>AI summary unavailable (OpenAI key not configured)</i></p>';
        if (CONFIG.OPENAI_API_KEY) {
            try {
                aiSummary = await generateNewsSummary(article);
            } catch (e) {
                console.error('AI Summary Error:', e);
            }
        }
        
        const newsItem = document.createElement('div');
        newsItem.className = `news-item ${impactLevel.class}`;
        newsItem.innerHTML = `
            <div class="news-header-item">
                <span class="impact-badge ${impactLevel.class}">${impactLevel.label}</span>
                <span class="news-time">${timeAgo}</span>
                <span class="news-source">${article.source.name}</span>
            </div>
            <h3>${article.title}</h3>
            <p class="news-excerpt">${article.description || 'No description available.'}</p>
            <div class="ai-summary">
                <div class="ai-label">
                    <i class="fas fa-sparkles"></i> AI Summary
                </div>
                ${aiSummary}
            </div>
            <div class="affected-pairs">
                <i class="fas fa-link"></i>
                <a href="${article.url}" target="_blank">Read full article</a>
            </div>
        `;
        
        newsList.appendChild(newsItem);
        
        // Send Telegram alert for high impact news
        if (impactLevel.class === 'high-impact' && state.telegramConnected) {
            const alertOn = document.getElementById('alertOnHighNews').checked;
            if (alertOn) {
                sendTelegramAlert(`🚨 HIGH IMPACT NEWS\n\n${article.title}\n\nSource: ${article.source.name}`);
            }
        }
    }
}

function determineImpact(article) {
    const title = article.title.toLowerCase();
    const keywords = {
        high: ['fed', 'ecb', 'rate', 'inflation', 'nfp', 'gdp', 'crisis'],
        medium: ['central bank', 'policy', 'economic', 'employment'],
        low: []
    };
    
    if (keywords.high.some(k => title.includes(k))) {
        return { label: 'HIGH', class: 'high-impact' };
    } else if (keywords.medium.some(k => title.includes(k))) {
        return { label: 'MED', class: 'medium-impact' };
    }
    return { label: 'LOW', class: 'low-impact' };
}

async function generateNewsSummary(article) {
    const response = await fetch(CONFIG.OPENAI_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'Kamu adalah analis pasar forex. Ringkas dampak berita terhadap pair forex. Format: **Dampak:** [Bullish/Bearish currency] • **Ide Trading:** [saran spesifik dengan level]. Jawab dalam Bahasa Indonesia.'
                },
                {
                    role: 'user',
                    content: `Analyze this news for forex trading:\n\nTitle: ${article.title}\n\nDescription: ${article.description}`
                }
            ],
            max_tokens: 150,
            temperature: 0.5
        })
    });
    
    const data = await response.json();
    const summary = data.choices[0].message.content;
    
    // Format summary as HTML
    return `<p>${summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
}


// ===== Telegram Alert System =====
function initTelegramSetup() {
    const btnConnect = document.getElementById('btnTelegramConnect');
    const btnTest = document.getElementById('btnTestAlert');
    const botTokenInput = document.getElementById('botToken');
    const chatIdInput = document.getElementById('chatId');
    
    // Load saved credentials
    if (CONFIG.TELEGRAM_BOT_TOKEN) {
        botTokenInput.value = CONFIG.TELEGRAM_BOT_TOKEN;
    }
    if (CONFIG.TELEGRAM_CHAT_ID) {
        chatIdInput.value = CONFIG.TELEGRAM_CHAT_ID;
    }
    
    btnConnect.addEventListener('click', () => {
        const botToken = botTokenInput.value.trim();
        const chatId = chatIdInput.value.trim();
        
        if (!botToken || !chatId) {
            alert('Masukkan Bot Token dan Chat ID!');
            return;
        }
        
        // Save to localStorage
        localStorage.setItem('telegram_bot_token', botToken);
        localStorage.setItem('telegram_chat_id', chatId);
        
        CONFIG.TELEGRAM_BOT_TOKEN = botToken;
        CONFIG.TELEGRAM_CHAT_ID = chatId;
        
        // Test connection
        testTelegramConnection();
    });
    
    btnTest.addEventListener('click', () => {
        if (!state.telegramConnected) {
            alert('Connect Telegram dulu!');
            return;
        }
        
        sendTelegramAlert('✅ Test alert dari Super Forex!\n\nTelegram bot berhasil terkoneksi. Kamu akan menerima sinyal trading di sini.');
    });
}

async function testTelegramConnection() {
    try {
        const url = `${CONFIG.TELEGRAM_API_URL}/bot${CONFIG.TELEGRAM_BOT_TOKEN}/getMe`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.ok) {
            state.telegramConnected = true;
            updateTelegramStatus(true);
            addAIMessage(`✅ Telegram connected! Bot: @${data.result.username}`);
        } else {
            throw new Error(data.description);
        }
    } catch (error) {
        state.telegramConnected = false;
        updateTelegramStatus(false);
        alert(`Telegram connection failed: ${error.message}`);
    }
}

function checkTelegramConnection() {
    if (CONFIG.TELEGRAM_BOT_TOKEN && CONFIG.TELEGRAM_CHAT_ID) {
        testTelegramConnection();
    }
}

function updateTelegramStatus(connected) {
    const statusEl = document.getElementById('telegramStatus');
    if (connected) {
        statusEl.innerHTML = '<span class="status-badge active">Connected</span>';
    } else {
        statusEl.innerHTML = '<span class="status-badge inactive">Disconnected</span>';
    }
}

async function sendTelegramAlert(message) {
    if (!state.telegramConnected) return;
    
    try {
        const url = `${CONFIG.TELEGRAM_API_URL}/bot${CONFIG.TELEGRAM_BOT_TOKEN}/sendMessage`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: CONFIG.TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        const data = await response.json();
        
        if (data.ok) {
            console.log('✅ Telegram alert sent!');
        } else {
            console.error('Telegram Error:', data.description);
        }
    } catch (error) {
        console.error('Telegram Send Error:', error);
    }
}

// ===== Signal Analysis Update =====
function updateSignalAnalysis() {
    // Simulated indicators per symbol
    const indicators = {
        'EURUSD': { rsi: 72.5, macd: 'Bullish', ma: 'Golden Cross', bb: 'Upper Band', stoch: 85.2, volume: 'High' },
        'GBPUSD': { rsi: 45.3, macd: 'Bearish', ma: 'Below', bb: 'Lower Band', stoch: 32.1, volume: 'Medium' },
        'XAUUSD': { rsi: 68.7, macd: 'Bullish', ma: 'Golden Cross', bb: 'Upper Band', stoch: 78.4, volume: 'High' },
        'BTCUSD': { rsi: 55.2, macd: 'Neutral', ma: 'Above', bb: 'Middle Band', stoch: 52.8, volume: 'High' }
    };
    
    const data = indicators[state.currentSymbol] || indicators['EURUSD'];
    
    // Update indicator values
    const indItems = document.querySelectorAll('.indicator-item');
    if (indItems.length >= 6) {
        updateIndicator(indItems[0], data.rsi);
        updateIndicator(indItems[1], data.macd, 'text');
        updateIndicator(indItems[2], data.ma, 'text');
        updateIndicator(indItems[3], data.bb, 'text');
        updateIndicator(indItems[4], data.stoch);
        updateIndicator(indItems[5], data.volume, 'text');
    }
    
    // Update signal boxes
    const bullishCount = [
        data.rsi > 50,
        data.macd.includes('Bullish'),
        data.ma.includes('Golden') || data.ma.includes('Above'),
        data.stoch > 50
    ].filter(Boolean).length;
    
    const techSignal = document.getElementById('technicalSignal');
    if (bullishCount >= 3) {
        techSignal.className = 'signal-box bullish';
        techSignal.querySelector('.signal-value').textContent = 'BULLISH';
        techSignal.querySelector('.signal-strength').textContent = `Strong • ${Math.round(bullishCount / 4 * 100)}%`;
        
        // Send Telegram alert if enabled
        if (state.telegramConnected && document.getElementById('alertOnBullish').checked) {
            if (state.lastSignal !== 'BULLISH') {
                sendTelegramAlert(`🟢 BULLISH SIGNAL\n\nPair: ${state.currentPair}\nStrength: Strong (${Math.round(bullishCount / 4 * 100)}%)\n\nRSI: ${data.rsi}\nMACD: ${data.macd}\nMA: ${data.ma}`);
                state.lastSignal = 'BULLISH';
            }
        }
    } else if (bullishCount <= 1) {
        techSignal.className = 'signal-box bearish';
        techSignal.querySelector('.signal-value').textContent = 'BEARISH';
        techSignal.querySelector('.signal-strength').textContent = `Strong • ${Math.round((4 - bullishCount) / 4 * 100)}%`;
        
        if (state.telegramConnected && document.getElementById('alertOnBearish').checked) {
            if (state.lastSignal !== 'BEARISH') {
                sendTelegramAlert(`🔴 BEARISH SIGNAL\n\nPair: ${state.currentPair}\nStrength: Strong (${Math.round((4 - bullishCount) / 4 * 100)}%)\n\nRSI: ${data.rsi}\nMACD: ${data.macd}\nMA: ${data.ma}`);
                state.lastSignal = 'BEARISH';
            }
        }
    }
}

function updateIndicator(element, value, type = 'number') {
    const valueSpan = element.querySelector('.ind-value');
    valueSpan.textContent = value;
    
    if (type === 'number') {
        const numValue = parseFloat(value);
        if (numValue > 70) {
            valueSpan.className = 'ind-value overbought';
        } else if (numValue < 30) {
            valueSpan.className = 'ind-value bearish';
        } else if (numValue > 50) {
            valueSpan.className = 'ind-value bullish';
        } else {
            valueSpan.className = 'ind-value neutral';
        }
    } else {
        const valLower = value.toLowerCase();
        if (valLower.includes('bullish') || valLower.includes('golden') || valLower.includes('above') || valLower.includes('high')) {
            valueSpan.className = 'ind-value bullish';
        } else if (valLower.includes('bearish') || valLower.includes('below')) {
            valueSpan.className = 'ind-value bearish';
        } else {
            valueSpan.className = 'ind-value neutral';
        }
    }
}

// ===== Utility Functions =====
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    return `${diffDays} day ago`;
}

console.log('✅ Super Forex AI Assistant Loaded!');
console.log('📝 Remember to configure API keys in app.js');



// ======================================
// TRADE JOURNAL MODULE
// ======================================

function initJournal() {
    const btnAddTrade = document.getElementById('btnAddTrade');
    const btnCloseAddTrade = document.getElementById('btnCloseAddTrade');
    const addTradeModal = document.getElementById('addTradeModal');
    const addTradeForm = document.getElementById('addTradeForm');
    const filterPair = document.getElementById('filterPair');
    const filterResult = document.getElementById('filterResult');
    
    // Set default date to today
    document.getElementById('tradeDate').valueAsDate = new Date();
    
    btnAddTrade.addEventListener('click', () => {
        addTradeModal.classList.add('active');
    });
    
    btnCloseAddTrade.addEventListener('click', () => {
        addTradeModal.classList.remove('active');
    });
    
    // Close modal on outside click
    addTradeModal.addEventListener('click', (e) => {
        if (e.target === addTradeModal) {
            addTradeModal.classList.remove('active');
        }
    });
    
    // Form submit
    addTradeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const trade = {
            id: Date.now(),
            pair: document.getElementById('tradePair').value,
            type: document.getElementById('tradeType').value,
            entry: parseFloat(document.getElementById('tradeEntry').value),
            exit: parseFloat(document.getElementById('tradeExit').value),
            lot: parseFloat(document.getElementById('tradeLot').value),
            pl: parseFloat(document.getElementById('tradePL').value),
            date: document.getElementById('tradeDate').value,
            notes: document.getElementById('tradeNotes').value,
        };
        
        state.trades.push(trade);
        saveTrades();
        renderJournal();
        
        addTradeModal.classList.remove('active');
        addTradeForm.reset();
        document.getElementById('tradeDate').valueAsDate = new Date();
        
        // Show success message in AI chat
        addAIMessage(`✅ Trade berhasil disimpan! ${trade.pair} ${trade.type} ${trade.pl >= 0 ? 'PROFIT' : 'LOSS'} $${Math.abs(trade.pl).toFixed(2)}`);
    });
    
    // Filters
    filterPair.addEventListener('change', renderJournal);
    filterResult.addEventListener('change', renderJournal);
}

function renderJournal() {
    const tradeList = document.getElementById('tradeList');
    const filterPair = document.getElementById('filterPair').value;
    const filterResult = document.getElementById('filterResult').value;
    
    // Filter trades
    let filteredTrades = state.trades;
    
    if (filterPair !== 'all') {
        filteredTrades = filteredTrades.filter(t => t.pair === filterPair);
    }
    
    if (filterResult === 'win') {
        filteredTrades = filteredTrades.filter(t => t.pl > 0);
    } else if (filterResult === 'loss') {
        filteredTrades = filteredTrades.filter(t => t.pl < 0);
    }
    
    // Sort by date (newest first)
    filteredTrades.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Render
    if (filteredTrades.length === 0) {
        tradeList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>Belum ada trade tercatat</h3>
                <p>Klik tombol "Tambah Trade" untuk mulai mencatat trading kamu</p>
            </div>
        `;
    } else {
        tradeList.innerHTML = filteredTrades.map(trade => {
            const isWin = trade.pl > 0;
            return `
                <div class="trade-item ${isWin ? 'win' : 'loss'}">
                    <div class="trade-info">
                        <span class="trade-pair">${trade.pair}</span>
                        <span class="trade-type ${trade.type}">${trade.type}</span>
                        <div class="trade-details">
                            <span>Entry: ${trade.entry}</span>
                            <span>Exit: ${trade.exit}</span>
                            <span>Lot: ${trade.lot}</span>
                            ${trade.notes ? `<span title="${trade.notes}"><i class="fas fa-note-sticky"></i></span>` : ''}
                        </div>
                    </div>
                    <div class="trade-result">
                        <span class="trade-pl ${isWin ? 'profit' : 'loss'}">${isWin ? '+' : ''}$${trade.pl.toFixed(2)}</span>
                        <span class="trade-date">${formatDate(trade.date)}</span>
                    </div>
                    <div class="trade-actions">
                        <button class="btn-trade-action" onclick="deleteTrade(${trade.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Update stats
    updateJournalStats();
}

function updateJournalStats() {
    const totalProfit = state.trades.reduce((sum, t) => sum + t.pl, 0);
    const wins = state.trades.filter(t => t.pl > 0).length;
    const losses = state.trades.filter(t => t.pl < 0).length;
    const winRate = state.trades.length > 0 ? (wins / state.trades.length * 100) : 0;
    
    const totalWinAmount = state.trades.filter(t => t.pl > 0).reduce((sum, t) => sum + t.pl, 0);
    const totalLossAmount = Math.abs(state.trades.filter(t => t.pl < 0).reduce((sum, t) => sum + t.pl, 0));
    const profitFactor = totalLossAmount > 0 ? (totalWinAmount / totalLossAmount) : 0;
    
    document.getElementById('totalProfit').textContent = `$${totalProfit.toFixed(2)}`;
    document.getElementById('totalProfit').className = `stat-value ${totalProfit >= 0 ? 'green' : 'red'}`;
    
    document.getElementById('winRate').textContent = `${winRate.toFixed(1)}%`;
    document.getElementById('totalTrades').textContent = state.trades.length;
    document.getElementById('profitFactor').textContent = profitFactor.toFixed(2);
}

function deleteTrade(id) {
    if (confirm('Hapus trade ini?')) {
        state.trades = state.trades.filter(t => t.id !== id);
        saveTrades();
        renderJournal();
    }
}

function saveTrades() {
    localStorage.setItem('forex_trades', JSON.stringify(state.trades));
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// ======================================
// BACKTEST MODULE
// ======================================

function initBacktest() {
    const btnRunBacktest = document.getElementById('btnRunBacktest');
    const backtestStartDate = document.getElementById('backtestStartDate');
    const backtestEndDate = document.getElementById('backtestEndDate');
    
    // Set default dates
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 3); // 3 months ago
    
    backtestStartDate.valueAsDate = startDate;
    backtestEndDate.valueAsDate = endDate;
    
    btnRunBacktest.addEventListener('click', runBacktest);
}

function runBacktest() {
    const pair = document.getElementById('backtestPair').value;
    const timeframe = document.getElementById('backtestTimeframe').value;
    const startDate = document.getElementById('backtestStartDate').value;
    const endDate = document.getElementById('backtestEndDate').value;
    const balance = parseFloat(document.getElementById('backtestBalance').value);
    const riskPercent = parseFloat(document.getElementById('backtestRisk').value);
    
    const useRSI = document.getElementById('useRSI').checked;
    const useMACD = document.getElementById('useMACD').checked;
    const useMA = document.getElementById('useMA').checked;
    
    if (!useRSI && !useMACD && !useMA) {
        alert('Pilih minimal 1 strategi!');
        return;
    }
    
    // Show loading
    document.getElementById('backtestResultsContent').style.display = 'flex';
    document.getElementById('backtestResultsData').classList.add('hidden');
    document.getElementById('backtestResultsContent').innerHTML = `
        <div style="text-align: center; padding: 60px;">
            <i class="fas fa-spinner fa-spin" style="font-size: 3rem; color: var(--accent-orange);"></i>
            <p style="margin-top: 16px; color: var(--text-secondary);">Menjalankan backtest...</p>
        </div>
    `;
    
    // Simulate backtest with timeout
    setTimeout(() => {
        const results = generateBacktestResults(pair, balance, riskPercent, useRSI, useMACD, useMA);
        displayBacktestResults(results);
    }, 2000);
}

function generateBacktestResults(pair, balance, riskPercent, useRSI, useMACD, useMA) {
    // Simulated backtest (in real app, you'd fetch historical data)
    const numTrades = Math.floor(Math.random() * 50) + 50; // 50-100 trades
    const winRate = 0.55 + Math.random() * 0.15; // 55-70% win rate
    
    const trades = [];
    let currentBalance = balance;
    let maxBalance = balance;
    let minBalance = balance;
    
    for (let i = 0; i < numTrades; i++) {
        const isWin = Math.random() < winRate;
        const riskAmount = currentBalance * (riskPercent / 100);
        const rr = 1.5 + Math.random() * 1; // Risk:Reward 1.5-2.5
        
        const pl = isWin ? (riskAmount * rr) : -riskAmount;
        currentBalance += pl;
        
        maxBalance = Math.max(maxBalance, currentBalance);
        minBalance = Math.min(minBalance, currentBalance);
        
        trades.push({
            id: i + 1,
            date: generateRandomDate(),
            type: Math.random() > 0.5 ? 'BUY' : 'SELL',
            pl: pl,
            balance: currentBalance
        });
    }
    
    const totalReturn = ((currentBalance - balance) / balance) * 100;
    const wins = trades.filter(t => t.pl > 0).length;
    const actualWinRate = (wins / numTrades) * 100;
    
    const totalWin = trades.filter(t => t.pl > 0).reduce((sum, t) => sum + t.pl, 0);
    const totalLoss = Math.abs(trades.filter(t => t.pl < 0).reduce((sum, t) => sum + t.pl, 0));
    const profitFactor = totalLoss > 0 ? (totalWin / totalLoss) : 0;
    
    const maxDrawdown = ((minBalance - maxBalance) / maxBalance) * 100;
    const sharpe = (totalReturn / 100) / (Math.random() * 0.5 + 0.2); // Simplified Sharpe
    
    return {
        totalReturn,
        winRate: actualWinRate,
        totalTrades: numTrades,
        profitFactor,
        maxDrawdown,
        sharpe,
        trades,
        finalBalance: currentBalance
    };
}

function displayBacktestResults(results) {
    document.getElementById('backtestResultsContent').style.display = 'none';
    document.getElementById('backtestResultsData').classList.remove('hidden');
    
    // Update stats
    document.getElementById('btTotalReturn').textContent = `${results.totalReturn >= 0 ? '+' : ''}${results.totalReturn.toFixed(2)}%`;
    document.getElementById('btTotalReturn').className = `result-value ${results.totalReturn >= 0 ? '' : 'red'}`;
    
    document.getElementById('btWinRate').textContent = `${results.winRate.toFixed(1)}%`;
    document.getElementById('btTotalTrades').textContent = results.totalTrades;
    document.getElementById('btProfitFactor').textContent = results.profitFactor.toFixed(2);
    document.getElementById('btMaxDrawdown').textContent = `${results.maxDrawdown.toFixed(2)}%`;
    document.getElementById('btSharpe').textContent = results.sharpe.toFixed(2);
    
    // Render equity curve
    renderEquityCurve(results.trades);
    
    // Render trade log (last 10 trades)
    const tradeLog = document.getElementById('btTradeLog');
    const lastTrades = results.trades.slice(-10).reverse();
    
    tradeLog.innerHTML = lastTrades.map(trade => {
        const isWin = trade.pl > 0;
        return `
            <div class="bt-trade-item ${isWin ? 'win' : 'loss'}">
                <div>
                    <strong>#${trade.id}</strong> • ${trade.type} • ${trade.date}
                </div>
                <div style="color: ${isWin ? 'var(--accent-green)' : 'var(--accent-red)'}; font-weight: 700;">
                    ${isWin ? '+' : ''}$${trade.pl.toFixed(2)}
                </div>
            </div>
        `;
    }).join('');
}

function renderEquityCurve(trades) {
    const canvas = document.getElementById('equityCurveChart');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Get balance data
    const balances = trades.map(t => t.balance);
    const minBalance = Math.min(...balances);
    const maxBalance = Math.max(...balances);
    
    // Draw background
    ctx.fillStyle = '#0d1119';
    ctx.fillRect(0, 0, width, height);
    
    // Draw grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 5; i++) {
        const y = padding + (height - 2 * padding) * i / 5;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // Draw equity curve
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    trades.forEach((trade, index) => {
        const x = padding + (width - 2 * padding) * index / (trades.length - 1);
        const y = height - padding - (height - 2 * padding) * (trade.balance - minBalance) / (maxBalance - minBalance);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.stroke();
    
    // Draw labels
    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
        const value = minBalance + (maxBalance - minBalance) * (5 - i) / 5;
        const y = padding + (height - 2 * padding) * i / 5;
        ctx.fillText(`$${value.toFixed(0)}`, padding - 10, y + 4);
    }
}

function generateRandomDate() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
    const month = months[Math.floor(Math.random() * 12)];
    const day = Math.floor(Math.random() * 28) + 1;
    return `${day} ${month}`;
}
