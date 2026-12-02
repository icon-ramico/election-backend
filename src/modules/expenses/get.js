import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/expenses        all rows
// GET /REST/expenses?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/expenses', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, allocation_id, document_id, status_id, amount, description, created_by, created_at
           FROM campaign."Expenses"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, allocation_id, document_id, status_id, amount, description, created_by, created_at
           FROM campaign."Expenses"
           ORDER BY id`
        );

    return ok(res, 'Expense', 'retrieved', rows);
  });
};
