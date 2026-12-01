import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/status_groups        all rows
// GET /REST/status_groups?id=5   one row
export default app => {
  app.get('/REST/status_groups', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name
           FROM campaign."Status_Groups"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name
           FROM campaign."Status_Groups"
           ORDER BY id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Status group not found.', 'Not found');
    return ok(res, 'Status group', 'retrieved', rows);
  });
};
