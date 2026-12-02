import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';
import { usersScope } from './users.scope.js';

// GET /REST/users        all rows
// GET /REST/users?id=5   one row
export default app => {
  app.get('/REST/users', usersScope, async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT ${req.columns}
           FROM nacl."Users"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT ${req.columns}
           FROM nacl."Users"
           ORDER BY id`
        );

    return ok(res, 'User', 'retrieved', rows);
  });
};
