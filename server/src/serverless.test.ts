import http from 'http';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import request from 'supertest';

const connectDatabase = vi.fn();
vi.mock('./config/database.js', () => ({
  connectDatabase: () => connectDatabase(),
  disconnectDatabase: vi.fn(),
}));

const { default: handler } = await import('./serverless.js');
const server = http.createServer((req, res) => {
  void handler(req, res);
});

describe('Vercel handler', () => {
  beforeEach(() => {
    connectDatabase.mockReset();
  });

  it('connects to the database, then serves the Express app', async () => {
    connectDatabase.mockResolvedValue(undefined);
    const res = await request(server).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(connectDatabase).toHaveBeenCalledTimes(1);
  });

  it('answers 503 when the database cannot be reached', async () => {
    connectDatabase.mockImplementation(async () => {
      throw new Error('down');
    });
    const res = await request(server).get('/api/health');
    expect(res.status).toBe(503);
  });
});
