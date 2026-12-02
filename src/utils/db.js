import pg from 'pg';

// Connection settings from the project .env (PG_* names). PG_PORT is optional (default 5432).
export const pool = new pg.Pool({
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT ?? 5432),
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
});
