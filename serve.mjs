
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  'dist'
);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf'
};

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error(
    'No generated website found. Run npm run build first.'
  );
  process.exit(1);
}

const server = http.createServer((req, res) => {
  // Disable caching during development.
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  try {
    const url = new URL(req.url, 'http://localhost');

    let file = path.resolve(
      root,
      '.' + decodeURIComponent(url.pathname)
    );

    if (
      file !== root &&
      !file.startsWith(root + path.sep)
    ) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    if (
      fs.existsSync(file) &&
      fs.statSync(file).isDirectory()
    ) {
      file = path.join(file, 'index.html');
    }

    if (!fs.existsSync(file)) {
      file = path.join(root, '404.html');
      res.statusCode = 404;
    }

    res.setHeader(
      'Content-Type',
      types[path.extname(file).toLowerCase()] ||
      'application/octet-stream'
    );

    const stream = fs.createReadStream(file);

    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(503, {
          'Content-Type': 'text/plain; charset=utf-8'
        }).end('Site is rebuilding. Refresh shortly.');
      } else {
        res.destroy();
      }
    });

    stream.pipe(res);
  } catch {
    res.writeHead(400).end('Bad request');
  }
});

const host = '127.0.0.1';
const preferred = Number(process.env.PORT || 4173);

if (
  !Number.isInteger(preferred) ||
  preferred < 1 ||
  preferred > 65535
) {
  console.error('PORT must be a valid port number.');
  process.exit(1);
}

let port = preferred;
const lastPort = Math.min(preferred + 9, 65535);

// Automatically try another port if occupied.
server.on('error', err => {
  if (
    err.code === 'EADDRINUSE' &&
    port < lastPort
  ) {
    console.warn(
      `Port ${port} is already in use. Trying ${port + 1}...`
    );

    port++;
    server.listen(port, host);
  } else {
    console.error(
      'Could not start preview: ' + err.message
    );
    process.exitCode = 1;
  }
});

server.on('listening', () => {
  console.log(`Preview running at http://${host}:${port}/`);
  console.log('Serving: ' + root);
  console.log(
    'After editing, run npm run build in another terminal and refresh.'
  );
});

server.listen(port, host);
