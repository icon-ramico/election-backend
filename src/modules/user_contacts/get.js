import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { userQuery } from './user_contacts.schema.js';

// GET /REST/user_contacts             all rows
// GET /REST/user_contacts?user_id=5   that user's contacts ([] when none)
export default app => {
  app.get('/REST/user_contacts', async (req, res) => {
    const { error, value } = userQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.user_id
      ? await pool.query(
          `SELECT id, user_id, contact_type_id, value, is_personal
           FROM nacl."User_Contacts"
           WHERE user_id = $1
           ORDER BY id`,
          [value.user_id]
        )
      : await pool.query(
          `SELECT id, user_id, contact_type_id, value, is_personal
           FROM nacl."User_Contacts"
           ORDER BY user_id, id`
        );

    return ok(res, 'User contact', 'retrieved', rows);
  });
};
