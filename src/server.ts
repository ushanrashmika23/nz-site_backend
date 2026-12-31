import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { disconnectPrisma } from "./config/prisma";
import { isD1Configured } from "./services/d1.service";

const r2Configured = Boolean(
  env.CLOUDFLARE_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY
);

const server = app.listen(env.PORT, () => {
  logger.info("server.started", {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    d1Configured: isD1Configured(),
    r2Configured,
  });
});

async function shutdown(signal: string): Promise<void> {
  logger.info("server.shutdown", { signal });
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
