import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/screens        all rows
// GET /REST/screens?id=5   one row
export default app => {
  app.get('/REST/screens', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, screen_group_id, name, name_ar, path, sort_order
           FROM nacl."Screens"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, screen_group_id, name, name_ar, path, sort_order
           FROM nacl."Screens"
           ORDER BY screen_group_id, sort_order, id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Screen not found.', 'Not found');
    return ok(res, 'Screen', 'retrieved', rows);
  });
};
