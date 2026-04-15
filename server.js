const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const SUBSCRIBERS_FILE = path.join(__dirname, 'subscribers.json');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function appendSubscriber(entry) {
  let list = [];
  try {
    const raw = fs.readFileSync(SUBSCRIBERS_FILE, 'utf8');
    list = JSON.parse(raw);
    if (!Array.isArray(list)) list = [];
  } catch (_) {
    list = [];
  }
  list.push(entry);
  fs.writeFileSync(SUBSCRIBERS_FILE, JSON.stringify(list, null, 2), 'utf8');
}
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json'
};

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);

// Generate a clean SVG placeholder for missing images.
// Uses the file's basename as the label so devs/clients see what's expected.
function placeholderSvg(reqPath) {
  const base = path.basename(reqPath, path.extname(reqPath))
    .replace(/[-_]/g, ' ')
    .toUpperCase();
  const isLogo = reqPath.includes('/logos/');
  const isClient = reqPath.includes('/clients/');
  const isHero = base.includes('HERO');

  // Sizes / styling depending on type — keep small, SVG scales anyway
  const w = isLogo ? 240 : (isHero ? 800 : 600);
  const h = isLogo ? 80 : (isClient ? 600 : (isHero ? 1000 : 800));
  const bg = isLogo ? '#F5F3F0' : '#0E1430';
  const fg = isLogo ? '#1B2F6E' : '#F5F3F0';
  const accent = '#1B2F6E';
  const fontSize = isLogo ? 28 : Math.round(Math.min(w, h) / 14);
  const subSize = Math.round(fontSize * 0.45);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg}"/>
      <stop offset="1" stop-color="${isLogo ? '#EAE7E1' : '#050817'}"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="20" cy="20" r="1" fill="${fg}" opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <rect width="${w}" height="${h}" fill="url(#dots)"/>
  <rect x="20" y="20" width="40" height="2" fill="${accent}"/>
  <rect x="20" y="20" width="2" height="40" fill="${accent}"/>
  <rect x="${w - 60}" y="${h - 22}" width="40" height="2" fill="${accent}"/>
  <rect x="${w - 22}" y="${h - 60}" width="2" height="40" fill="${accent}"/>
  <text x="50%" y="48%" font-family="'JetBrains Mono', monospace" font-size="${subSize}" fill="${fg}" opacity="0.55" text-anchor="middle" letter-spacing="3">[ PLACEHOLDER ]</text>
  <text x="50%" y="56%" font-family="'Inter', sans-serif" font-size="${fontSize}" font-weight="900" fill="${fg}" text-anchor="middle" letter-spacing="2">${base}</text>
</svg>`;
}

const server = http.createServer((req, res) => {
  // Strip query string + decode
  const urlPath = decodeURIComponent(req.url.split('?')[0]);

  // ── API: POST /api/subscribe ──
  if (req.method === 'POST' && urlPath === '/api/subscribe') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      // Hard cap to avoid abuse — 10kb is plenty for a contact form
      if (body.length > 10_000) {
        req.destroy();
      }
    });
    req.on('end', () => {
      let data;
      try {
        data = JSON.parse(body);
      } catch (_) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'JSON inválido' }));
        return;
      }

      const email = String(data.email || '').trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'Email inválido' }));
        return;
      }

      const entry = {
        nombre: String(data.nombre || '').trim().slice(0, 120),
        email,
        servicio: String(data.servicio || '').trim().slice(0, 60),
        mensaje: String(data.mensaje || '').trim().slice(0, 2000),
        newsletter: data.newsletter !== false,
        ip: req.socket.remoteAddress || '',
        userAgent: (req.headers['user-agent'] || '').slice(0, 200),
        createdAt: new Date().toISOString()
      };

      try {
        appendSubscriber(entry);
      } catch (err) {
        console.error('No se pudo guardar el suscriptor:', err);
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'No se pudo guardar' }));
        return;
      }

      console.log('[contacto] nuevo:', entry.email, '·', entry.servicio || '—');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  const safePath = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.join(__dirname, safePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Image fallback: serve SVG placeholder so dev preview never breaks
      if (IMAGE_EXTS.has(ext)) {
        const svg = placeholderSvg(safePath);
        res.writeHead(200, {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(svg);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found: ' + safePath);
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});
