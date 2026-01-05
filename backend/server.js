const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const initDb = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

let db;

initDb().then(_db => {
    db = _db;
    console.log('Database initialized');
});

// Routes will go here
app.get('/', (req, res) => {
    res.send('Stock Tracker API is running');
});

// API: Get Portfolio
app.get('/api/portfolio', async (req, res) => {
    try {
        const holdings = await db.all('SELECT * FROM holdings');
        const portfolio = holdings.map(h => {
            // Mock current price: Buy Price * random(0.8, 1.2)
            const currentPrice = h.buyPrice * (0.8 + Math.random() * 0.4);
            const gainLoss = (currentPrice - h.buyPrice) * h.quantity;
            const gainLossPercent = ((currentPrice - h.buyPrice) / h.buyPrice) * 100;

            return {
                ...h,
                currentPrice: parseFloat(currentPrice.toFixed(2)),
                gainLoss: parseFloat(gainLoss.toFixed(2)),
                gainLossPercent: parseFloat(gainLossPercent.toFixed(2))
            };
        });
        res.json(portfolio);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Add Stock
app.post('/api/stocks', async (req, res) => {
    const { symbol, name, buyDate, buyPrice, quantity } = req.body;
    if (!symbol || !buyDate || !buyPrice || !quantity) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const result = await db.run(
            'INSERT INTO holdings (symbol, name, buyDate, buyPrice, quantity) VALUES (?, ?, ?, ?, ?)',
            [symbol, name || '', buyDate, buyPrice, quantity]
        );
        res.json({ id: result.lastID, symbol, name, buyDate, buyPrice, quantity });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Update Stock
app.put('/api/stocks/:id', async (req, res) => {
    const { id } = req.params;
    const { symbol, name, buyDate, buyPrice, quantity } = req.body;

    if (!symbol || !buyDate || !buyPrice || !quantity) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        await db.run(
            'UPDATE holdings SET symbol = ?, name = ?, buyDate = ?, buyPrice = ?, quantity = ? WHERE id = ?',
            [symbol, name || '', buyDate, buyPrice, quantity, id]
        );
        res.json({ id, symbol, name, buyDate, buyPrice, quantity });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Delete Stock
app.delete('/api/stocks/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.run('DELETE FROM holdings WHERE id = ?', [id]);
        res.json({ message: 'Deleted', id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Sell Stock (Partial or Full)
app.post('/api/sell', async (req, res) => {
    const { id, price, date, quantity } = req.body;
    // id is holding id

    try {
        const holding = await db.get('SELECT * FROM holdings WHERE id = ?', [id]);
        if (!holding) {
            return res.status(404).json({ error: 'Holding not found' });
        }

        if (quantity > holding.quantity) {
            return res.status(400).json({ error: 'Not enough quantity' });
        }

        const gain = (price - holding.buyPrice) * quantity;
        const total = price * quantity;

        // Record Transaction
        await db.run(
            'INSERT INTO transactions (symbol, name, type, quantity, price, date, total, gain) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [holding.symbol, holding.name, 'SELL', quantity, price, date, total, gain]
        );

        // Update or Delete Holding
        if (quantity === holding.quantity) {
            await db.run('DELETE FROM holdings WHERE id = ?', [id]);
        } else {
            await db.run('UPDATE holdings SET quantity = quantity - ? WHERE id = ?', [quantity, id]);
        }

        res.json({ message: 'Sold successfully', gain });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Record Dividend
app.post('/api/dividend', async (req, res) => {
    const { id, amount, date } = req.body;
    // amount is total dividend or per share? Let's assume price per share and calculate total, OR just total amount. 
    // Usually user receives a total check. But for tracking, maybe per share is good.
    // Let's stick to "Per Share" to be consistent with stock prices, or let user input "Total Amount". 
    // Decision: Per Share (Dividend) + Quantity = Total.
    const { pricePerShare } = req.body;

    try {
        const holding = await db.get('SELECT * FROM holdings WHERE id = ?', [id]);
        if (!holding) {
            return res.status(404).json({ error: 'Holding not found' });
        }

        const total = pricePerShare * holding.quantity;

        await db.run(
            'INSERT INTO transactions (symbol, name, type, quantity, price, date, total, gain) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [holding.symbol, holding.name, 'DIVIDEND', holding.quantity, pricePerShare, date, total, total]
        );

        res.json({ message: 'Dividend recorded', total });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Get History
app.get('/api/history', async (req, res) => {
    try {
        const history = await db.all('SELECT * FROM transactions ORDER BY date DESC');
        res.json(history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Risk Analysis
app.get('/api/risk', async (req, res) => {
    try {
        const holdings = await db.all('SELECT * FROM holdings');
        if (holdings.length === 0) {
            return res.json({
                message: 'No holdings to analyze',
                score: 0,
                diversity: [],
                volatility: "無資料",
                totalHoldings: 0,
                individualRisks: [],
                comprehensiveAnalysis: "目前沒有持倉，無法進行風險評估。"
            });
        }

        // Mock Risk Analysis
        const sectors = ['Technology', 'Finance', 'Healthcare', 'Consumer', 'Energy'];
        const allocation = {};
        let totalValue = 0;

        const individualRisks = holdings.map(h => {
            const value = h.buyPrice * h.quantity;
            totalValue += value;
            // Default mock sector
            let sector = sectors[h.symbol.length % sectors.length];

            let riskLevel = "中等";
            let riskDesc = "該股票波動相對穩定，建議持續觀察季報表現。";
            let attributes = ["一般股票"];
            let composition = "";
            let news = [];
            let trend = { direction: "持平", reason: "市場觀望中" };

            // Advanced mock logic for specific known stocks
            let name = h.name;
            if (h.symbol === '2330' || h.symbol.includes('台積電')) {
                sector = 'Semiconductor'; // Correct sector for TSMC
                if (!name) name = "台積電";
                riskLevel = "低";
                riskDesc = "身為權值龍頭股，長期競爭力強，但也受半導體週期影響。";
                attributes = ["半導體", "權值股", "AI概念股"];
                news = [
                    { title: "法說會展望樂觀，資本支出維持高檔", date: "2026-01-15" },
                    { title: "先進封裝產能供不應求", date: "2026-01-10" }
                ];
                trend = { direction: "看多", reason: "AI 需求強勁帶動先進製程營收。" };
            } else if (h.symbol === '0050') {
                sector = 'ETF'; // Correct sector for 0050
                if (!name) name = "元大台灣50";
                riskLevel = "中等";
                riskDesc = "追蹤台灣50指數，分散投資於市值前50大公司。";
                attributes = ["ETF", "市值型", "被動投資"];
                composition = "台積電, 鴻海, 聯發科, 台達電, 富邦金...";
                news = [
                    { title: "外資持續買超台股ETF", date: "2026-01-12" }
                ];
                trend = { direction: "看多", reason: "跟隨大盤長期趨勢向上。" };
            } else if (h.symbol === '0056') {
                sector = 'ETF'; // Correct sector for 0056
                if (!name) name = "元大高股息";
                riskLevel = "中等";
                riskDesc = "高股息ETF，成分股波動相對較大，需注意填息狀況。";
                attributes = ["ETF", "高股息", "ESG"];
                composition = "緯創, 廣達, 光寶科, 英業達...";
                news = [
                    { title: "成分股換股名單出爐", date: "2025-12-20" }
                ];
                trend = { direction: "中立", reason: "殖利率優於定存，但股價成長動能趨緩。" };
            } else if (value > 100000) {
                riskLevel = "高";
                riskDesc = "單一持倉金額較大，若遇市場回調可能影響資產淨值較鉅。";
                attributes = ["重倉股"];
                trend = { direction: "警戒", reason: "持倉集中度過高。" };
            }

            allocation[sector] = (allocation[sector] || 0) + value;

            return {
                symbol: h.symbol,
                name: name,
                riskLevel: riskLevel,
                description: riskDesc,
                attributes: attributes,
                composition: composition,
                news: news,
                trend: trend
            };
        });

        // Recommendation Logic
        const presentSectors = Object.keys(allocation);
        let recommendations = [];

        // Define candidates
        const candidates = {
            'Finance': { symbol: '2881', name: '富邦金', price: 65.5, reason: '金融股獲利穩定，適合做為防禦性資產配置。' },
            'Cement': { symbol: '1101', name: '台泥', price: 32.4, reason: '傳產龍頭，現金股利穩定，具備高殖利率特性。' },
            'Telecom': { symbol: '2412', name: '中華電', price: 120.0, reason: '電信龍頭，營運受景氣影響小，適合長期存股。' },
            'Technology': { symbol: '2454', name: '聯發科', price: 950.0, reason: 'IC設計龍頭，受惠AI手機換機潮，成長動能強勁。' }
        };

        if (!presentSectors.includes('Finance') && !presentSectors.some(s => s === 'ETF')) {
            recommendations.push({ ...candidates['Finance'], sector: 'Finance' });
        }
        if (!presentSectors.includes('Technology') && !presentSectors.some(s => s === 'Semiconductor')) {
            recommendations.push({ ...candidates['Technology'], sector: 'Technology' });
        }
        if (recommendations.length < 2) {
            recommendations.push({ ...candidates['Telecom'], sector: 'Telecom' });
        }

        // Deduplicate holdings
        const holdingSymbols = holdings.map(h => h.symbol);
        recommendations = recommendations.filter(r => !holdingSymbols.includes(r.symbol)).slice(0, 3);


        // Calculate diversity score based on sector count
        const diversityScore = Math.min(Object.keys(allocation).length * 20, 100);
        let comprehensiveAnalysis = `目前總共持有 ${holdings.length} 檔股票。`;

        if (diversityScore < 60) {
            comprehensiveAnalysis += " 產業分佈較為單一，建議增加不同產業的配置。";
        } else {
            comprehensiveAnalysis += " 產業分佈相對均衡。";
        }

        res.json({
            totalHoldings: holdings.length,
            diversity: Object.keys(allocation).map(k => ({ category: k, percentage: Math.round((allocation[k] / totalValue) * 100) })),
            volatility: diversityScore > 80 ? "低" : (diversityScore > 50 ? "中等" : "中高"),
            individualRisks: individualRisks,
            comprehensiveAnalysis: comprehensiveAnalysis,
            recommendations: recommendations
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API: Get Stock Price/Name from TWSE (Search by Code or Name)
app.get('/api/price/:query', async (req, res) => {
    const query = req.params.query;
    if (!query) {
        return res.status(400).json({ error: 'Query is required' });
    }

    try {
        // Fetch all stock data from TWSE
        const response = await fetch('https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL');
        if (!response.ok) {
            throw new Error(`External API error: ${response.statusText}`);
        }
        const data = await response.json();

        // Find the specific stock by Code or Name
        // Priority: Exact Code > Exact Name > Partial Name
        let stock = data.find(item => item.Code === query);

        if (!stock) {
            stock = data.find(item => item.Name === query);
        }

        if (!stock) {
            stock = data.find(item => item.Name.includes(query));
        }

        if (stock) {
            // Price might contain commas or be a string, parse it
            const price = parseFloat(stock.ClosingPrice.replace(/,/g, ''));
            if (!isNaN(price)) {
                res.json({ symbol: stock.Code, price: price, name: stock.Name });
            } else {
                res.status(404).json({ error: 'Price not available for this stock' });
            }
        } else {
            res.status(404).json({ error: 'Stock not found' });
        }
    } catch (err) {
        console.error('Error fetching stock price:', err);
        res.status(500).json({ error: 'Failed to fetch stock price' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
