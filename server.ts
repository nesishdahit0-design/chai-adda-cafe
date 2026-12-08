import { spawn, type ChildProcess } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const PREVIEW_API_PORT = Number(process.env.PREVIEW_API_PORT || 8001);
const DJANGO_API_URL = (process.env.DJANGO_API_URL || '').trim();
const TARGET_API_URL = DJANGO_API_URL || `http://127.0.0.1:${PREVIEW_API_PORT}`;

let pythonProc: ChildProcess | null = null;

function startPythonBackend() {
  if (DJANGO_API_URL) {
    console.log(`Forwarding /api requests to external Django server: ${DJANGO_API_URL}`);
    return;
  }

  const scriptPath = path.join(__dirname, 'backend', 'preview_server.py');
  pythonProc = spawn('python3', [scriptPath], {
    env: { ...process.env, PREVIEW_API_PORT: String(PREVIEW_API_PORT) },
    stdio: 'inherit',
  });

  pythonProc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`Python API server exited with code ${code}`);
    }
  });
}

function forwardApiRequest(req: express.Request, res: express.Response) {
  const target = new URL(req.originalUrl, TARGET_API_URL);
  const proxyReq = http.request(
    {
      hostname: target.hostname,
      port: Number(target.port || 80),
      path: `${target.pathname}${target.search}`,
      method: req.method,
      headers: {
        ...req.headers,
        host: target.host,
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on('error', (err) => {
    if (!res.headersSent) {
      res.status(502).json({ detail: `API backend unavailable: ${err.message}` });
    }
  });

  req.pipe(proxyReq, { end: true });
}

async function bootstrap() {
  startPythonBackend();

  const app = express();
  app.use('/api', forwardApiRequest);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chai Adda Café running at http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    if (pythonProc) {
      pythonProc.kill('SIGTERM');
    }
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
