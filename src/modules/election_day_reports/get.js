import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/election_day_reports        all rows
// GET /REST/election_day_reports?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/election_day_reports', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const scope = await staffScope(req); // null = all rows (data_scope 'all')
    const { rows } = await pool.query(
      `SELECT id, staff_id, area_id, status_id, started_at, ended_at, needs, notes, created_by, created_at
       FROM campaign."Election_Day_Reports"
       WHERE ($1::int IS NULL OR id = $1)
         AND ($2::int[] IS NULL OR staff_id = ANY($2))
       ORDER BY id`,
      [value.id ?? null, scope]
    );

    return ok(res, 'Election day report', 'retrieved', rows);
  });
};
