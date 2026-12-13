import type { IncomingMessage, ServerResponse } from 'http';
import { getApiApp } from '../server/app';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    if (req.url) {
      const urlObj = new URL(req.url, 'http://localhost');
      const rewrittenPath = urlObj.searchParams.get('__sg_path');
      if (rewrittenPath !== null) {
        urlObj.searchParams.delete('__sg_path');
        const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
        const qs = urlObj.searchParams.toString();
        req.url = `/api/${cleanSubPath}${qs ? `?${qs}` : ''}`;
      }
    }

    const app = await getApiApp();
    await new Promise<void>((resolve, reject) => {
      if (res.writableEnded) {
        resolve();
        return;
      }
      res.once('finish', resolve);
      res.once('close', resolve);
      app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1], (err?: unknown) => {
        if (err) {
          reject(err);
        } else if (!res.headersSent) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `API route not found: ${req.url}` }));
          resolve();
        } else {
          resolve();
        }
      });
    });
  } catch (err) {
    console.error('Vercel API handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: (err as Error)?.message || 'Internal server error',
        }),
      );
    }
  }
}
