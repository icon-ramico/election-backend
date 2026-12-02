import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { updateBody } from './users.schema.js';
import { usersScope } from './users.scope.js';

// PUT /REST/users?id=5   body: { first_name, last_name, email }
// role_id and the password cannot be changed here — use POST /REST/users/reset_password.
export default app => {
  app.put('/REST/users', usersScope, async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = updateBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Users"
       SET first_name = $1,
           last_name = $2,
           email = $3
       WHERE id = $4
       RETURNING ${req.columns}`,
      [value.first_name, value.last_name, value.email, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'User not found.', 'Not found');
    return ok(res, 'User', 'updated', rows);
  });
};
