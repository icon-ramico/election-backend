import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './staff.schema.js';

// PUT /REST/staff?id=5   body: { user_id, supervisor_id, area_id, status_id, employee_no, assigned_on }   (full update)
export default app => {
  app.put('/REST/staff', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Staff"', 'id = ANY($2)', q.value.id))) return fail(res, 404, 'Staff member not found.', 'Not found');

    if (!(await statusesInGroup(pool, [value.status_id], 'Staff')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Staff status');

    const { rows } = await pool.query(
      `UPDATE campaign."Staff"
       SET user_id = $1,
           supervisor_id = $2,
           area_id = $3,
           status_id = $4,
           employee_no = $5,
           assigned_on = COALESCE($6, assigned_on)
       WHERE id = $7
       RETURNING id, user_id, supervisor_id, area_id, status_id, employee_no, assigned_on, created_by, created_at`,
      [value.user_id, value.supervisor_id, value.area_id, value.status_id, value.employee_no || null, value.assigned_on ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Staff member not found.', 'Not found');
    return ok(res, 'Staff member', 'updated', rows);
  });
};
