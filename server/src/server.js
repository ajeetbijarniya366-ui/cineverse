import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDatabase, isMemoryDatabase, stopDatabase } from './config/database.js';
import { seedDatabase } from './scripts/seed.js';

dotenv.config();

const start = async () => {
  await connectDatabase();
  if (isMemoryDatabase() || process.env.SEED_ON_START === 'true') await seedDatabase();

  const port = Number(process.env.PORT) || 5000;
  const server = createApp().listen(port, () => {
    console.info(`[server] CINEVERSE API listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await stopDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((error) => {
  console.error('[server] Failed to start:', error);
  process.exit(1);
});