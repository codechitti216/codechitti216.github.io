import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

const MEDIA = /\.(png|jpe?g|gif|webp|svg|mp4|webm|ogv|mov)$/i;
const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
};

// Files that sit next to a note in content/ are served at /content/...
function contentMedia() {
  const root = path.resolve(__dirname, 'content');

  function fileFor(url) {
    let rel = decodeURIComponent(url.split('?')[0]);
    if (!rel.startsWith('/content/')) return null;
    rel = rel.slice('/content/'.length);
    const file = path.resolve(root, rel);
    if (file !== root && !file.startsWith(root + path.sep)) return null;
    if (!MEDIA.test(file) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
    return file;
  }

  function walk(dir, copyTo) {
    for (const name of fs.readdirSync(dir)) {
      const abs = path.join(dir, name);
      if (fs.statSync(abs).isDirectory()) walk(abs, copyTo);
      else if (MEDIA.test(name)) {
        const dest = path.join(copyTo, path.relative(root, abs));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(abs, dest);
      }
    }
  }

  function serveContentMedia(req, res, next) {
    const file = fileFor(req.url || '');
    if (!file) return next();
    const stat = fs.statSync(file);
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const match = /bytes=(\d*)-(\d*)/.exec(range);
      if (!match) return next();
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Number(match[2]) : stat.size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= stat.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': type,
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
    });
    fs.createReadStream(file).pipe(res);
  }

  return {
    name: 'content-media',
    configureServer(server) {
      server.middlewares.use(serveContentMedia);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveContentMedia);
    },
    closeBundle() {
      const dest = path.resolve(__dirname, 'dist/content');
      if (fs.existsSync(root)) walk(root, dest);
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), contentMedia()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.md'],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
    // Ensure public directory files are copied correctly
    copyPublicDir: true,
  },
  // Explicitly configure public directory
  publicDir: 'public',
});
