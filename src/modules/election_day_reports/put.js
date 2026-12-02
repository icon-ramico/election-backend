import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './election_day_reports.schema.js';

// PUT /REST/election_day_reports?id=5   body: { staff_id, area_id, status_id, started_at, ended_at, needs, notes }   (full update)
export default app => {
  app.put('/REST/election_day_reports', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Election_Day_Reports"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Election day report not found.', 'Not found');
    if (value.staff_id != null && !(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Election Day')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Election Day status');

    const { rows } = await pool.query(
      `UPDATE campaign."Election_Day_Reports"
       SET staff_id = $1,
           area_id = $2,
           status_id = $3,
           started_at = $4,
           ended_at = $5,
           needs = $6,
           notes = $7
       WHERE id = $8
       RETURNING id, staff_id, area_id, status_id, started_at, ended_at, needs, notes, created_by, created_at`,
      [value.staff_id, value.area_id, value.status_id, value.started_at, value.ended_at, value.needs || null, value.notes || null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Election day report not found.', 'Not found');
    return ok(res, 'Election day report', 'updated', rows);
  });
};
