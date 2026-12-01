import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './routes.schema.js';

// PUT /REST/routes?id=5   body: { name }
export default app => {
  app.put('/REST/routes', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Routes"
       SET name = $1
       WHERE id = $2
       RETURNING id, name`,
      [value.name ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Route not found.', 'Not found');
    return ok(res, 'Route', 'updated', rows);
  });
};
