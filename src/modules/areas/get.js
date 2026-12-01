import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/areas        all rows
// GET /REST/areas?id=5   one row
export default app => {
  app.get('/REST/areas', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name, name_ar, latitude, longitude, created_by, created_at
           FROM campaign."Areas"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name, name_ar, latitude, longitude, created_by, created_at
           FROM campaign."Areas"
           ORDER BY name`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Area not found.', 'Not found');
    return ok(res, 'Area', 'retrieved', rows);
  });
};
