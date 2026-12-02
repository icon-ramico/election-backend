import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './expenses.schema.js';

// POST /REST/expenses   body: { allocation_id, document_id, status_id, amount, description }   (created_by from the token)
export default app => {
  app.post('/REST/expenses', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Allocations"', 'staff_id = ANY($2)', value.allocation_id))) return fail(res, 403, 'Forbidden.', 'Allocation outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Expense')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Expense status');

    const { rows } = await pool.query(
      `INSERT INTO campaign."Expenses" (allocation_id, document_id, status_id, amount, description, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, allocation_id, document_id, status_id, amount, description, created_by, created_at`,
      [value.allocation_id, value.document_id, value.status_id, value.amount, value.description || null, req.user.user_id]
    );

    return ok(res, 'Expense', 'created', rows, 201);
  });
};
