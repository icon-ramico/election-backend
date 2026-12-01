import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './routes.schema.js';

// POST /REST/routes   body: { name }
export default app => {
  app.post('/REST/routes', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO nacl."Routes" (name)
       VALUES ($1)
       RETURNING id, name`,
      [value.name ?? null]
    );

    return ok(res, 'Route', 'created', rows, 201);
  });
};
