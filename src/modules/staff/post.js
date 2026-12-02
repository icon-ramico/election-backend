import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './staff.schema.js';

// POST /REST/staff   body: { user_id, supervisor_id, area_id, status_id, employee_no, assigned_on }   (created_by from the token)
export default app => {
  app.post('/REST/staff', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    if (!(await statusesInGroup(pool, [value.status_id], 'Staff')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Staff status');

    const { rows } = await pool.query(
      `INSERT INTO campaign."Staff" (user_id, supervisor_id, area_id, status_id, employee_no, assigned_on, created_by)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_DATE), $7)
       RETURNING id, user_id, supervisor_id, area_id, status_id, employee_no, assigned_on, created_by, created_at`,
      [value.user_id, value.supervisor_id, value.area_id, value.status_id, value.employee_no || null, value.assigned_on ?? null, req.user.user_id]
    );

    return ok(res, 'Staff member', 'created', rows, 201);
  });
};
