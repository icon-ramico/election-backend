import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';

// DELETE /REST/status_groups?id=5   -> data: [{ id }]
export default app => {
  app.delete('/REST/status_groups', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { rows } = await pool.query(
      `DELETE FROM campaign."Status_Groups"
       WHERE id = $1
       RETURNING id`,
      [q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Status group not found.', 'Not found');
    return ok(res, 'Status group', 'deleted', rows);
  });
};
