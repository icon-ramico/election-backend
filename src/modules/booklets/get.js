import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/booklets        all rows
// GET /REST/booklets?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/booklets', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const scope = await staffScope(req); // null = all rows (data_scope 'all')
    const { rows } = await pool.query(
      `SELECT id, staff_id, work_status_id, custody_status_id, booklet_no, pages_count, created_by, created_at
       FROM campaign."Booklets"
       WHERE ($1::int IS NULL OR id = $1)
         AND ($2::int[] IS NULL OR staff_id = ANY($2))
       ORDER BY id`,
      [value.id ?? null, scope]
    );

    return ok(res, 'Booklet', 'retrieved', rows);
  });
};
