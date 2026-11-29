#!/usr/bin/env node
/**
 * Thungara - Zero-Dependency Local Development Server
 * Serves static files, replicates Vercel production rewrites (/ -> /app/index.html),
 * and applies security headers without any external dependencies.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname);
const PORT = parseInt(process.env.PORT || '8765', 10);
const HOST = process.env.HOST || 'localhost';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

function createServer() {
  return http.createServer((req, res) => {
    // Only accept GET and HEAD requests
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    const host = req.headers.host || 'localhost';
    const parsedUrl = new URL(req.url, `http://${host}`);
    let pathname = decodeURIComponent(parsedUrl.pathname || '/');

    // Replicate Vercel rewrites:
    if (pathname === '/' || pathname === '') {
      pathname = '/app/index.html';
    } else if (pathname === '/sw.js') {
      pathname = '/app/sw.js';
    }

    // Resolve absolute path and enforce path traversal safety
    const safePath = path.normalize(path.join(ROOT_DIR, pathname));
    if (!safePath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden: Access Denied');
      return;
    }

    // Check if target exists
    fs.stat(safePath, (err, stats) => {
      if (err || !stats) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(`404 Not Found: ${pathname}`);
        return;
      }

      let filePath = safePath;
      if (stats.isDirectory()) {
        filePath = path.join(safePath, 'index.html');
      }

      fs.readFile(filePath, (readErr, content) => {
        if (readErr) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('500 Internal Server Error');
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        // Apply headers
        const headers = Object.assign({}, SECURITY_HEADERS, {
          'Content-Type': contentType,
          'Content-Length': Buffer.byteLength(content)
        });

        // Add caching headers
        if (pathname.startsWith('/data/') || pathname.startsWith('/assets/')) {
          headers['Cache-Control'] = 'public, max-age=31536000, immutable';
        } else if (pathname.endsWith('sw.js')) {
          headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
        }

        res.writeHead(200, headers);
        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.end(content);
        }
      });
    });
  });
}

function startServer(port = PORT, host = HOST) {
  const server = createServer();
  server.listen(port, host, () => {
    console.log('======================================================================');
    console.log('   THUNGARA LOCAL DEVELOPMENT SERVER');
    console.log('======================================================================');
    console.log(`  Local URL    : http://${host}:${port}/`);
    console.log(`  Direct App   : http://${host}:${port}/app/index.html`);
    console.log(`  Test Runner  : http://${host}:${port}/tests/test_runner.html`);
    console.log(`  Root Dir     : ${ROOT_DIR}`);
    console.log('  Press Ctrl+C to stop the server.');
    console.log('======================================================================\n');
  });

  return server;
}

if (require.main === module) {
  const server = startServer();

  const shutdown = () => {
    console.log('\n[INFO] Gracefully shutting down Thungara server...');
    server.close(() => {
      console.log('[INFO] Server stopped.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

module.exports = { createServer, startServer, PORT, HOST };
