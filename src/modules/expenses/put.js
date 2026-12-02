import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './expenses.schema.js';

// PUT /REST/expenses?id=5   body: { allocation_id, document_id, status_id, amount, description }   (full update)
export default app => {
  app.put('/REST/expenses', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Expenses"', 'allocation_id IN (SELECT a.id FROM campaign."Allocations" a WHERE a.staff_id = ANY($2))', q.value.id))) return fail(res, 404, 'Expense not found.', 'Not found');
    if (!(await rowAllowed(req, 'campaign."Allocations"', 'staff_id = ANY($2)', value.allocation_id))) return fail(res, 403, 'Forbidden.', 'Allocation outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Expense')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Expense status');

    const { rows } = await pool.query(
      `UPDATE campaign."Expenses"
       SET allocation_id = $1,
           document_id = $2,
           status_id = $3,
           amount = $4,
           description = $5
       WHERE id = $6
       RETURNING id, allocation_id, document_id, status_id, amount, description, created_by, created_at`,
      [value.allocation_id, value.document_id, value.status_id, value.amount, value.description || null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Expense not found.', 'Not found');
    return ok(res, 'Expense', 'updated', rows);
  });
};
