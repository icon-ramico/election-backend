import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { updateBody } from './booklets.schema.js';
import { checkStatuses } from './checks.js';

// PUT /REST/booklets?id=5   body: { staff_id, work_status_id, custody_status_id, booklet_no, pages_count }
export default app => {
  app.put('/REST/booklets', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = updateBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Booklets"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Booklet not found.', 'Not found');
    if (value.staff_id != null && !(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    const problem = await checkStatuses(pool, [value]);
    if (problem) return fail(res, 400, 'Invalid value.', problem);

    const { rows } = await pool.query(
      `UPDATE campaign."Booklets"
       SET staff_id = $1,
           work_status_id = $2,
           custody_status_id = $3,
           booklet_no = $4,
           pages_count = $5
       WHERE id = $6
       RETURNING id, staff_id, work_status_id, custody_status_id, booklet_no, pages_count, created_by, created_at`,
      [value.staff_id, value.work_status_id, value.custody_status_id, value.booklet_no, value.pages_count, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Booklet not found.', 'Not found');
    return ok(res, 'Booklet', 'updated', rows);
  });
};
