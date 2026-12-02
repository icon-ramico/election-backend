import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { userQueryRequired } from './user_contacts.schema.js';

// DELETE /REST/user_contacts?user_id=5   deletes all of that user's contacts -> data: [{ id }, ...]
export default app => {
  app.delete('/REST/user_contacts', async (req, res) => {
    const q = userQueryRequired.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { rows } = await pool.query(
      `DELETE FROM nacl."User_Contacts"
       WHERE user_id = $1
       RETURNING id`,
      [q.value.user_id]
    );

    if (rows.length === 0) return fail(res, 404, 'User contacts not found.', 'Not found');
    return ok(res, 'User contact', 'deleted', rows);
  });
};
