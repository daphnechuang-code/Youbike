import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

const YOUBIKE_API_URL = 'https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json';

// In-memory cache to ensure snappy responses and prevent hitting Open Data rate limits
interface CacheState {
  data: any[] | null;
  lastFetched: number;
  errorCount: number;
}

const cache: CacheState = {
  data: null,
  lastFetched: 0,
  errorCount: 0,
};

const CACHE_TTL_MS = 15 * 1000; // 15 seconds cache

async function fetchYoubikeData(force = false) {
  const now = Date.now();
  if (!force && cache.data && now - cache.lastFetched < CACHE_TTL_MS) {
    return { data: cache.data, cached: true, updatedTime: new Date(cache.lastFetched).toISOString() };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(YOUBIKE_API_URL, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'TaipeiYouBikeRealtime/1.0',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OpenData API responded with status ${response.status}`);
    }

    const rawData = await response.json();
    if (Array.isArray(rawData)) {
      cache.data = rawData;
      cache.lastFetched = now;
      cache.errorCount = 0;
      return { data: rawData, cached: false, updatedTime: new Date(now).toISOString() };
    } else {
      throw new Error('Invalid JSON format received from Open Data API');
    }
  } catch (err: any) {
    console.error('Error fetching YouBike Open Data:', err.message || err);
    if (cache.data) {
      // Fallback to cached data if available
      return {
        data: cache.data,
        cached: true,
        stale: true,
        updatedTime: new Date(cache.lastFetched).toISOString(),
        warning: `無法連線至最新政府資料源 (${err.message})，目前顯示快取資料`,
      };
    }
    throw err;
  }
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    cachedStations: cache.data ? cache.data.length : 0,
    lastFetched: cache.lastFetched ? new Date(cache.lastFetched).toISOString() : null,
  });
});

app.get('/api/youbike', async (req, res) => {
  try {
    const force = req.query.force === 'true';
    const result = await fetchYoubikeData(force);
    res.json({
      success: true,
      count: result.data.length,
      cached: result.cached,
      stale: (result as any).stale || false,
      updatedTime: result.updatedTime,
      warning: (result as any).warning,
      data: result.data,
    });
  } catch (error: any) {
    res.status(502).json({
      success: false,
      error: '無法取得臺北市 YouBike 即時開放資料，請稍後再試。',
      details: error.message || 'Unknown error',
    });
  }
});

// Districts helper endpoint
app.get('/api/districts', async (req, res) => {
  try {
    const result = await fetchYoubikeData();
    const districts = Array.from(
      new Set(result.data.map((item: any) => item.sarea).filter(Boolean))
    );
    res.json({
      success: true,
      districts,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`臺北市 YouBike 服務啟動中: http://localhost:${PORT}`);
  });
}

startServer();
