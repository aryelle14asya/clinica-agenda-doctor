import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",               // pasta onde serão geradas as migrations
  schema: "./src/db/**/*.ts",     // pega todos os arquivos .ts dentro de src/db
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!, // pega a URL do banco do seu .env
  },
});
