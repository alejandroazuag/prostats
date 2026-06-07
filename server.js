const express = require('express');
const path = require('path');
const https = require('https');
const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/{*endpoint}', (req, res) => {
  const endpoint = req.params.endpoint;
  const qs = new URLSearchParams(req.query).toString();
  const eaUrl = 'https://proclubs.ea.com/api/fc/' + endpoint + (qs ? '?' + qs : '');

  const options = {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Referer': 'https://proclubs.ea.com/',
      'Origin': 'https://proclubs.ea.com',
      'sec-ch-ua': '"Chromium";v="124", "Google Chrome";v="124"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-origin',
      'Connection': 'keep-alive',
    }
  };

  https.get(eaUrl, options, (eaRes) => {
    let chunks = [];
    eaRes.on('data', chunk => chunks.push(chunk));
    eaRes.on('end', () => {
      const buffer = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Access-Control-Allow-Origin', '*');

      // Manejar respuesta comprimida
      const encoding = eaRes.headers['content-encoding'];
      if (encoding === 'gzip' || encoding === 'br') {
        const zlib = require('zlib');
        const decompress = encoding === 'gzip' ? zlib.gunzip : zlib.brotliDecompress;
        decompress(buffer, (err, decoded) => {
          if (err) res.send(buffer);
          else res.send(decoded.toString('utf-8'));
        });
      } else {
        res.send(buffer.toString('utf-8'));
      }
    });
  }).on('error', (err) => {
    res.status(500).json({ error: err.message });
  });
});

app.get('{*splat}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('ProStats corriendo en http://localhost:' + PORT);
});