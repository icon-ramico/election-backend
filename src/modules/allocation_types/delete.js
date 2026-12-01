import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';

// DELETE /REST/allocation_types?id=5   -> data: [{ id }]
export default app => {
  app.delete('/REST/allocation_types', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { rows } = await pool.query(
      `DELETE FROM campaign."Allocation_Types"
       WHERE id = $1
       RETURNING id`,
      [q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Allocation type not found.', 'Not found');
    return ok(res, 'Allocation type', 'deleted', rows);
  });
};
