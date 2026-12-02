import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';

// POST /REST/users/logout   (token required) -> sets the caller's is_logged_in = false
export default app => {
  app.post('/REST/users/logout', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Users"
       SET is_logged_in = false
       WHERE id = $1
       RETURNING id`,
      [req.user.user_id]
    );

    if (rows.length === 0) return fail(res, 404, 'User not found.', 'Not found');
    return ok(res, 'User', 'logged out', rows);
  });
};
