import mariadb from 'mariadb';

export function createMariaDbAdapter(dbConfig) {
  const pool = mariadb.createPool({
    host: dbConfig.host,
    port: dbConfig.port,
    database: dbConfig.database,
    user: dbConfig.user,
    password: dbConfig.password,
    connectionLimit: dbConfig.connectionLimit
  });

  return {
    driver: 'mariadb',
    async ping() {
      let connection;
      try {
        connection = await pool.getConnection();
        await connection.query('SELECT 1 AS ok');
        return { ok: true };
      } finally {
        if (connection) connection.release();
      }
    },
    async close() { await pool.end(); },
    pool
  };
}
