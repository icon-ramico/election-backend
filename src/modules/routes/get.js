import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/routes        all rows
// GET /REST/routes?id=5   one row
export default app => {
  app.get('/REST/routes', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name
           FROM nacl."Routes"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name
           FROM nacl."Routes"
           ORDER BY name`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Route not found.', 'Not found');
    return ok(res, 'Route', 'retrieved', rows);
  });
};
