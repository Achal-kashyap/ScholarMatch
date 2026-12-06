/* ==========================================================================
   ScholarMatch — Local Development Server (server.js)
   Serves static files AND /api/chat for local testing without Vercel CLI.
   ========================================================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Load .env if present
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const chatHandler = require('./api/chat.js');
const authHandler = require('./api/auth.js');
const applicationsHandler = require('./api/applications.js');
const adminHandler = require('./api/admin.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const PORT = process.env.PORT || 3000;

const API_ROUTES = {
  '/api/chat': chatHandler,
  '/api/auth': authHandler,
  '/api/applications': applicationsHandler,
  '/api/admin': adminHandler
};

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (API_ROUTES[urlPath]) {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += chunk;
    });
    req.on('end', async () => {
      req.body = rawBody;
      const expressRes = {
        statusCode: 200,
        setHeader(k, v) {
          res.setHeader(k, v);
        },
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(obj) {
          res.writeHead(this.statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(obj));
        },
        end() {
          res.writeHead(this.statusCode);
          res.end();
        }
      };
      await API_ROUTES[urlPath](req, expressRes);
    });
    return;
  }

  let mappedPath = urlPath;
  if (urlPath === '/admin' || urlPath === '/admin/') {
    mappedPath = '/pages/admin/admin-login.html';
  }

  let filePath = path.join(__dirname, mappedPath === '/' ? 'index.html' : mappedPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`ScholarMatch local server running at http://localhost:${PORT}`);
});
