import express from 'express';
import cors from 'cors';
import { loadConfig } from './config.js';
import { createDatabaseAdapter } from './db/index.js';

const config = loadConfig();
const database = createDatabaseAdapter(config);
const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: config.frontendOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (_request, response) => {
  try {
    const databaseStatus = await database.ping();
    response.json({ ok: true, service: 'coinviper-api', database: database.driver, databaseStatus });
  } catch (_error) {
    response.status(503).json({ ok: false, service: 'coinviper-api', database: database.driver, error: 'database_unavailable' });
  }
});

const server = app.listen(config.port, () => console.log(`CoinViper API listening on port ${config.port}`));

async function shutdown(signal) {
  console.log(`${signal} received; shutting down`);
  server.close(async () => { await database.close(); process.exit(0); });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
