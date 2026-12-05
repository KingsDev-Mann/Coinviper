import 'dotenv/config';

const requiredInProduction = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  if (nodeEnv === 'production') {
    const missing = requiredInProduction.filter((key) => !env[key]);
    if (missing.length) throw new Error(`Missing required production configuration: ${missing.join(', ')}`);
  }
  return {
    nodeEnv,
    port: Number(env.PORT || 4000),
    frontendOrigin: env.FRONTEND_ORIGIN || 'http://localhost:3000',
    db: {
      driver: env.DB_DRIVER || 'mariadb',
      host: env.DB_HOST || '127.0.0.1',
      port: Number(env.DB_PORT || 3306),
      database: env.DB_NAME || 'coinviper',
      user: env.DB_USER || 'coinviper_app',
      password: env.DB_PASSWORD || '',
      connectionLimit: Number(env.DB_POOL_SIZE || 5)
    }
  };
}
