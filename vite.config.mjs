import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

function localApiPlugin() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        const name = url.pathname.replace(/^\/+/, '').replace(/[^a-z0-9_-]/gi, '');
        const file = resolve(process.cwd(), 'api', `${name}.mjs`);
        if (!name || !existsSync(file)) return next();

        req.query = Object.fromEntries(url.searchParams.entries());
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const raw = Buffer.concat(chunks).toString('utf8');
          try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
        }

        res.status = code => { res.statusCode = code; return res; };
        res.json = data => {
          if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        };

        try {
          const mod = await server.ssrLoadModule(`/api/${name}.mjs`);
          await mod.default(req, res);
        } catch (err) {
          console.error(err);
          if (!res.headersSent) res.status(500).json({ error: 'server' });
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), localApiPlugin()] });
