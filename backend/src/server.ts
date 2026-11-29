import app from './app';
import { cache } from './cache/cache';
import { db } from './config/db';
import { env } from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`Sweety API listening on http://localhost:${env.PORT}`);
});

const shutdown = (signal: string) => {
  console.log(`Received ${signal}; shutting down.`);

  server.close(async (error) => {
    try {
      await cache.quit();
      await db.end();
    } catch (closeError) {
      console.error(closeError);
    }

    if (error) {
      console.error(error);
      process.exitCode = 1;
    }

    process.exit();
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
