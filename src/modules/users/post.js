import bcrypt from 'bcryptjs';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './users.schema.js';
import { usersScope } from './users.scope.js';

// POST /REST/users   body: { role_id, first_name, last_name, email, password }
export default app => {
  app.post('/REST/users', usersScope, async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const password_hash = await bcrypt.hash(value.password, 10); // password.json: bcrypt, cost 10

    const { rows } = await pool.query(
      `INSERT INTO nacl."Users" (role_id, first_name, last_name, email, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${req.columns}`,
      [value.role_id, value.first_name, value.last_name, value.email, password_hash]
    );

    return ok(res, 'User', 'created', rows, 201);
  });
};
