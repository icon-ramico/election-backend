import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './election_day_reports.schema.js';

// POST /REST/election_day_reports   body: { staff_id, area_id, status_id, started_at, ended_at, needs, notes }   (created_by from the token)
export default app => {
  app.post('/REST/election_day_reports', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Election Day')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Election Day status');

    const { rows } = await pool.query(
      `INSERT INTO campaign."Election_Day_Reports" (staff_id, area_id, status_id, started_at, ended_at, needs, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, staff_id, area_id, status_id, started_at, ended_at, needs, notes, created_by, created_at`,
      [value.staff_id, value.area_id, value.status_id, value.started_at, value.ended_at, value.needs || null, value.notes || null, req.user.user_id]
    );

    return ok(res, 'Election day report', 'created', rows, 201);
  });
};
