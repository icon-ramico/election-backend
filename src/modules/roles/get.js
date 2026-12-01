import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/roles        all rows
// GET /REST/roles?id=5   one row
export default app => {
  app.get('/REST/roles', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, screen_id, name, name_ar
           FROM nacl."Roles"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, screen_id, name, name_ar
           FROM nacl."Roles"
           ORDER BY id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Role not found.', 'Not found');
    return ok(res, 'Role', 'retrieved', rows);
  });
};
