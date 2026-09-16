import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const EXTERNAL_API_URL = 'https://api.uzautotrailer.uz/products';

// In-memory cache for products
let cachedProducts: any[] | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Helper to load bundled fallback data if network fails
function getBundledFallback(): any[] {
  try {
    const fallbackPath = path.join(process.cwd(), 'src', 'data', 'productsFallback.json');
    if (fs.existsSync(fallbackPath)) {
      const content = fs.readFileSync(fallbackPath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Failed to read fallback products:', err);
  }
  return [];
}

async function fetchExternalProducts(): Promise<any[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(EXTERNAL_API_URL, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'UzAutoTrailer-Catalog/1.0',
        'Accept': 'application/json',
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`External API responded with status ${res.status}`);
    }

    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      cachedProducts = data;
      lastFetchTime = Date.now();
      return data;
    }
    throw new Error('Invalid data format from external API');
  } catch (err: any) {
    clearTimeout(timeoutId);
    console.warn('External API fetch failed, using cache/fallback:', err.message);
    if (cachedProducts && cachedProducts.length > 0) {
      return cachedProducts;
    }
    const fallback = getBundledFallback();
    if (fallback.length > 0) {
      cachedProducts = fallback;
    }
    return fallback;
  }
}

// Pre-load cache asynchronously on startup
fetchExternalProducts().then((p) => {
  console.log(`Initial product cache loaded: ${p.length} items`);
}).catch(() => {});

async function startServer() {
  // CORS & Security headers for API
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Products API proxy endpoint
  app.get('/api/products', async (_req, res) => {
    try {
      const now = Date.now();
      if (cachedProducts && now - lastFetchTime < CACHE_TTL_MS) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cachedProducts);
      }

      const products = await fetchExternalProducts();
      res.setHeader('X-Cache', 'MISS');
      res.json(products);
    } catch (err: any) {
      console.error('Error handling /api/products:', err);
      const fallback = getBundledFallback();
      res.json(fallback);
    }
  });

  // Optional image proxy route to prevent mixed-content or referrer issues
  app.get('/api/image-proxy', async (req, res) => {
    const rawUrl = req.query.url;
    if (typeof rawUrl !== 'string' || !rawUrl) {
      return res.status(400).send('Missing url parameter');
    }

    const targetUrl = rawUrl.startsWith('http')
      ? rawUrl
      : `https://api.uzautotrailer.uz${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;

    try {
      const imgRes = await fetch(targetUrl, {
        headers: {
          'Referer': 'https://api.uzautotrailer.uz/',
        },
      });

      if (!imgRes.ok) {
        return res.status(imgRes.status).send('Failed to fetch image');
      }

      const contentType = imgRes.headers.get('content-type') || 'image/webp';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const arrayBuffer = await imgRes.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      res.status(500).send('Image proxy error');
    }
  });

  // Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
