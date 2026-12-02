import bcrypt from 'bcryptjs';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { resetPasswordBody } from './users.schema.js';

// POST /REST/users/reset_password   (token required)
// body: { current_password, new_password } — the caller changes their own password.
export default app => {
  app.post('/REST/users/reset_password', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = resetPasswordBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const found = await pool.query(
      `SELECT password_hash
       FROM nacl."Users"
       WHERE id = $1`,
      [req.user.user_id]
    );

    if (found.rows.length === 0) return fail(res, 404, 'User not found.', 'Not found');
    if (!(await bcrypt.compare(value.current_password, found.rows[0].password_hash)))
      return fail(res, 401, 'Current password is incorrect.', 'Unauthorized');

    const password_hash = await bcrypt.hash(value.new_password, 10);

    const { rows } = await pool.query(
      `UPDATE nacl."Users"
       SET password_hash = $1
       WHERE id = $2
       RETURNING id`,
      [password_hash, req.user.user_id]
    );

    return ok(res, 'Password', 'reset', rows);
  });
};
