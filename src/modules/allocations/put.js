import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { body } from './allocations.schema.js';

// PUT /REST/allocations?id=5   body: { staff_id, allocation_type_id, amount }   (full update)
export default app => {
  app.put('/REST/allocations', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Allocations"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Allocation not found.', 'Not found');
    if (value.staff_id != null && !(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    const { rows } = await pool.query(
      `UPDATE campaign."Allocations"
       SET staff_id = $1,
           allocation_type_id = $2,
           amount = $3
       WHERE id = $4
       RETURNING id, staff_id, allocation_type_id, amount, created_by, created_at`,
      [value.staff_id, value.allocation_type_id, value.amount, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Allocation not found.', 'Not found');
    return ok(res, 'Allocation', 'updated', rows);
  });
};
