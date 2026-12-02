import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';

// DELETE /REST/booklets?id=5   -> data: [{ id }]
export default app => {
  app.delete('/REST/booklets', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);
    if (!(await rowAllowed(req, 'campaign."Booklets"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Booklet not found.', 'Not found');

    const { rows } = await pool.query(
      `DELETE FROM campaign."Booklets"
       WHERE id = $1
       RETURNING id`,
      [q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Booklet not found.', 'Not found');
    return ok(res, 'Booklet', 'deleted', rows);
  });
};
