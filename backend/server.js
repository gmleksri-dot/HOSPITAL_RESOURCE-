const env = require('./src/config/env');
const { pool, verifyDatabaseConnection } = require('./src/config/db');
const app = require('./src/app');

let server;

async function startServer() {
  try {
    await verifyDatabaseConnection();
    console.log('[DB] MySQL connection verified.');
  } catch (err) {
    console.warn(
      `[DB] Warning: MySQL not reachable at startup (${err.code || err.message}). /api/health/database will return 503 until available.`,
    );
  }

  server = app.listen(env.port, () => {
    console.log(
      `[SERVER] MediResource API listening on http://localhost:${env.port} (${env.nodeEnv})`,
    );
  });
}

function shutdown(signal) {
  console.log(`[SERVER] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      try {
        await pool.end();
        console.log('[DB] MySQL pool closed.');
      } catch (err) {
        console.error(`[DB] Error closing MySQL pool: ${err.message}`);
      } finally {
        process.exit(0);
      }
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error(`[SERVER] Fatal startup error: ${err.message}`);
  process.exit(1);
});
