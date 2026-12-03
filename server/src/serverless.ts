import type { IncomingMessage, ServerResponse } from 'http';
import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import './models/index.js';

/**
 * Vercel entry point. The database connection is opened once per warm instance and reused by later
 * requests. Nothing else runs at startup (indexes are created with `npm run sync-indexes`).
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await connectDatabase();
  } catch {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: { message: 'Database unavailable' } }));
    return;
  }
  app(req, res);
}
