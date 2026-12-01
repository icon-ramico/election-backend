import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/statuses        all rows
// GET /REST/statuses?id=5   one row
export default app => {
  app.get('/REST/statuses', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, status_group_id, name, name_ar, color, sort_order
           FROM campaign."Statuses"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, status_group_id, name, name_ar, color, sort_order
           FROM campaign."Statuses"
           ORDER BY status_group_id, sort_order, id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Status not found.', 'Not found');
    return ok(res, 'Status', 'retrieved', rows);
  });
};
