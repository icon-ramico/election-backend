import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { updateBody } from './tasks.schema.js';

// PUT /REST/tasks?id=5   body: { staff_id, status_id, title, details, due_date }
export default app => {
  app.put('/REST/tasks', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = updateBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Tasks"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Task not found.', 'Not found');
    if (value.staff_id != null && !(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Task')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Task status');

    const { rows } = await pool.query(
      `UPDATE campaign."Tasks"
       SET staff_id = $1,
           status_id = $2,
           title = $3,
           details = $4,
           due_date = $5
       WHERE id = $6
       RETURNING id, staff_id, status_id, title, details, due_date, created_by, created_at`,
      [value.staff_id, value.status_id, value.title, value.details || null, value.due_date, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Task not found.', 'Not found');
    return ok(res, 'Task', 'updated', rows);
  });
};
