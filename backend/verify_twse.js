const https = require('https');

const url = 'https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL';

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
        // Stop after receiving some data to avoid downloading everything
        if (data.length > 2000) {
            res.destroy();
            try {
                // Try to parse what we have (it might be incomplete json, so we slice to closing bracket if array)
                // Actually, let's just find the first object structure manually or log raw string
                console.log('Data Snippet:', data.substring(0, 500));
            } catch (e) {
                console.log('Error parsing snippet:', e);
            }
        }
    });

    res.on('end', () => {
        console.log('Request ended');
    });

}).on('error', (err) => {
    console.error('Error:', err.message);
});
