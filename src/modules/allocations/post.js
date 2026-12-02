import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { body } from './allocations.schema.js';

// POST /REST/allocations   body: { staff_id, allocation_type_id, amount }   (created_by from the token)
export default app => {
  app.post('/REST/allocations', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    const { rows } = await pool.query(
      `INSERT INTO campaign."Allocations" (staff_id, allocation_type_id, amount, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, staff_id, allocation_type_id, amount, created_by, created_at`,
      [value.staff_id, value.allocation_type_id, value.amount, req.user.user_id]
    );

    return ok(res, 'Allocation', 'created', rows, 201);
  });
};
