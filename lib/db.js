import { Pool } from "pg";

const globalForPg = globalThis;

const pool =
  globalForPg.pgPool ||
  new Pool(
    process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.DB_HOST || "localhost",
          port: Number(process.env.DB_PORT) || 5432,
          database: process.env.DB_NAME || "mini_product_listing",
          user: process.env.DB_USER || "postgres",
          password: process.env.DB_PASSWORD || "",
        }
  );

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export default pool;
