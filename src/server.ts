import { app } from "./app";
import { env } from "./config/env";
import { disconnectPrisma } from "./config/prisma";

const server = app.listen(env.PORT, () => {
  console.log(
    `[nx-site-backend] Node.js server listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
  );
});

async function shutdown(signal: string): Promise<void> {
  console.log(`[nx-site-backend] Received ${signal}, shutting down...`);
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
