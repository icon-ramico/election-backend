import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/tasks        all rows
// GET /REST/tasks?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/tasks', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, staff_id, status_id, title, details, due_date, created_by, created_at
           FROM campaign."Tasks"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, staff_id, status_id, title, details, due_date, created_by, created_at
           FROM campaign."Tasks"
           ORDER BY id`
        );

    return ok(res, 'Task', 'retrieved', rows);
  });
};
