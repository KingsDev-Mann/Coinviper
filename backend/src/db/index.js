import { createMariaDbAdapter } from './mariadb.js';
import { createAlternateAdapter } from './alternate.js';

export function createDatabaseAdapter(config) {
  if (config.db.driver === 'mariadb') return createMariaDbAdapter(config.db);
  if (config.db.driver === 'alternate') return createAlternateAdapter(config.db);
  throw new Error(`Unsupported DB_DRIVER: ${config.db.driver}`);
}
