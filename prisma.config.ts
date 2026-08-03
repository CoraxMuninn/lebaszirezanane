import { defineConfig } from "prisma/config";
import { config as loadEnv } from "dotenv";

loadEnv();

const connectionString = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

export default defineConfig({
  datasource: {
    url: connectionString,
  },
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
