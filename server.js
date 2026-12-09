const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const port = process.env.PORT || 3000;
const dataFile = path.join(__dirname, 'data', 'offers.json');
const currencies = ['GBP', 'NGN', 'USD', 'EUR', 'CAD'];
const examples = [
  { id: 'example-1', displayName: 'Amara O.', give: 'NGN', receive: 'CAD', amount: 2850000, rate: 1 / 1100, postedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), example: true },
  { id: 'example-2', displayName: 'David K.', give: 'NGN', receive: 'CAD', amount: 4500000, rate: 1 / 1080, postedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), example: true },
  { id: 'example-3', displayName: 'Tola A.', give: 'NGN', receive: 'CAD', amount: 1500000, rate: 1 / 1050, postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), example: true },
  { id: 'example-4', displayName: 'Nneka M.', give: 'CAD', receive: 'NGN', amount: 4000, rate: 1050, postedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), example: true },
  { id: 'example-5', displayName: 'Olu A.', give: 'CAD', receive: 'NGN', amount: 3000, rate: 1000, postedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(), example: true }
];
const assets = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/marketplace.css': ['marketplace.css', 'text/css; charset=utf-8'],
  '/flags.svg': ['flags.svg', 'image/svg+xml'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8']
};

function readOffers() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

function validOffer(offer) {
  const displayName = typeof offer?.displayName === 'string' ? offer.displayName : offer?.name;
  return offer && typeof displayName === 'string' && displayName.trim().length >= 2 && displayName.trim().length <= 50 &&
    typeof offer.email === 'string' && offer.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(offer.email) &&
    currencies.includes(offer.give) && currencies.includes(offer.receive) && offer.give !== offer.receive &&
    typeof offer.amount === 'number' && Number.isFinite(offer.amount) && offer.amount >= 0.01 && offer.amount <= 1e12 &&
    typeof offer.rate === 'number' && Number.isFinite(offer.rate) && offer.rate >= 1e-12 && offer.rate <= 1e12 &&
    Number.isFinite(offer.amount * offer.rate) && offer.amount * offer.rate > 0;
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/offers') {
    try {
      const publicOffers = [...examples, ...readOffers()].map(offer => ({
        id: offer.id,
        displayName: (offer.displayName || offer.name || 'Community member').trim(),
        give: offer.give, receive: offer.receive, amount: offer.amount, rate: offer.rate,
        postedAt: offer.postedAt, example: Boolean(offer.example)
      }));
      return sendJson(res, 200, publicOffers);
    } catch {
      return sendJson(res, 500, { error: 'Could not load offers.' });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/offers') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 16384) req.destroy();
    });
    req.on('end', () => {
      try {
        const input = JSON.parse(body);
        if (!validOffer(input)) return sendJson(res, 400, { error: 'Please enter valid offer details.' });
        const offer = {
          id: randomUUID(), displayName: (input.displayName || input.name).trim(), email: input.email.trim(),
          give: input.give, receive: input.receive, amount: input.amount, rate: input.rate,
          postedAt: new Date().toISOString()
        };
        const offers = readOffers();
        offers.push(offer);
        fs.mkdirSync(path.dirname(dataFile), { recursive: true });
        fs.writeFileSync(dataFile, JSON.stringify(offers, null, 2));
        const { email, ...publicOffer } = offer;
        return sendJson(res, 201, publicOffer);
      } catch {
        return sendJson(res, 400, { error: 'Could not save your offer. Please try again.' });
      }
    });
    return;
  }

  if (req.method === 'GET' && assets[url.pathname]) {
    const [file, type] = assets[url.pathname];
    res.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
    return fs.createReadStream(path.join(__dirname, 'public', file)).pipe(res);
  }
  sendJson(res, 404, { error: 'Not found.' });
}).listen(port, () => console.log(`TheRatePadi is running on http://localhost:${port}`));
