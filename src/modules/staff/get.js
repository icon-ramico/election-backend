import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/staff        all rows
// GET /REST/staff?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/staff', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, user_id, supervisor_id, area_id, status_id, employee_no, assigned_on, created_by, created_at
           FROM campaign."Staff"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, user_id, supervisor_id, area_id, status_id, employee_no, assigned_on, created_by, created_at
           FROM campaign."Staff"
           ORDER BY id`
        );

    return ok(res, 'Staff member', 'retrieved', rows);
  });
};
