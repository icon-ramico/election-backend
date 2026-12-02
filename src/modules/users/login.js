import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { loginBody } from './users.schema.js';
import { usersScope } from './users.scope.js';

// POST /REST/users/login   body: { email, password }   (public — see middlewares/public_routes)
// Sets is_logged_in = true and returns the bare JWT in the TOKEN_KEY response header.
// data[0] also carries role_name and role_name_ar.
// Logging in again issues a fresh token (new iat, new expiry).
// The email is matched case-insensitively: Joi lowercases it, the query compares lower(email).
export default app => {
  app.post('/REST/users/login', usersScope, async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = loginBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const found = await pool.query(
      `SELECT id, role_id, password_hash
       FROM nacl."Users"
       WHERE lower(email) = $1`,
      [value.email]
    );

    const user = found.rows[0];
    // Same answer for unknown email and wrong password.
    if (!user || !(await bcrypt.compare(value.password, user.password_hash)))
      return fail(res, 401, 'Invalid email or password.', 'Unauthorized');

    const { rows } = await pool.query(
      `UPDATE nacl."Users"
       SET is_logged_in = true
       WHERE id = $1
       RETURNING ${req.columns}`,
      [user.id]
    );

    const iat = Math.floor(Date.now() / 1000); // Unix time, seconds
    // Role names for the UI (other roles cannot read /REST/roles).
    const role = await pool.query(
      `SELECT name AS role_name, name_ar AS role_name_ar
       FROM nacl."Roles"
       WHERE id = $1`,
      [user.role_id]
    );
    rows[0] = { ...rows[0], ...role.rows[0] };

    const token = jwt.sign({ user_id: user.id, role_id: user.role_id, iat }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION,
    });

    res.set(process.env.TOKEN_KEY, token);
    return ok(res, 'User', 'logged in', rows);
  });
};
