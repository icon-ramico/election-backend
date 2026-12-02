import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/expenses        all rows
// GET /REST/expenses?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/expenses', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const scope = await staffScope(req); // null = all rows (data_scope 'all')
    const { rows } = await pool.query(
      `SELECT id, allocation_id, document_id, status_id, amount, description, created_by, created_at
       FROM campaign."Expenses"
       WHERE ($1::int IS NULL OR id = $1)
         AND ($2::int[] IS NULL OR allocation_id IN (SELECT a.id FROM campaign."Allocations" a WHERE a.staff_id = ANY($2)))
       ORDER BY id`,
      [value.id ?? null, scope]
    );

    return ok(res, 'Expense', 'retrieved', rows);
  });
};
