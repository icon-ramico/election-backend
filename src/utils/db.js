import pg from 'pg';

// Connection settings come from the PG* variables in backend/.env.
export const pool = new pg.Pool();
