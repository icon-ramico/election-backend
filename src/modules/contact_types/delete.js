import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';

// DELETE /REST/contact_types?id=5   -> data: [{ id }]
export default app => {
  app.delete('/REST/contact_types', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { rows } = await pool.query(
      `DELETE FROM nacl."Contact_Types"
       WHERE id = $1
       RETURNING id`,
      [q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Contact type not found.', 'Not found');
    return ok(res, 'Contact type', 'deleted', rows);
  });
};
