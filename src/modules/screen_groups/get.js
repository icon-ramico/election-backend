import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/screen_groups        all rows
// GET /REST/screen_groups?id=5   one row
export default app => {
  app.get('/REST/screen_groups', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name, name_ar, sort_order
           FROM nacl."Screen_Groups"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name, name_ar, sort_order
           FROM nacl."Screen_Groups"
           ORDER BY sort_order, id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Screen group not found.', 'Not found');
    return ok(res, 'Screen group', 'retrieved', rows);
  });
};
