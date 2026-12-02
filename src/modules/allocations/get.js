import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/allocations        all rows
// GET /REST/allocations?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/allocations', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, staff_id, allocation_type_id, amount, created_by, created_at
           FROM campaign."Allocations"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, staff_id, allocation_type_id, amount, created_by, created_at
           FROM campaign."Allocations"
           ORDER BY id`
        );

    return ok(res, 'Allocation', 'retrieved', rows);
  });
};
