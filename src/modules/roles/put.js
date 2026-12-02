import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './roles.schema.js';

// PUT /REST/roles?id=5   body: { screen_id, name, name_ar, data_scope }
export default app => {
  app.put('/REST/roles', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Roles"
       SET screen_id = COALESCE($1, (SELECT id FROM nacl."Screens" WHERE path = '/')),
           name = $2,
           name_ar = $3,
           data_scope = $4
       WHERE id = $5
       RETURNING id, screen_id, name, name_ar, data_scope`,
      [value.screen_id ?? null, value.name ?? null, value.name_ar ?? null, value.data_scope, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Role not found.', 'Not found');
    return ok(res, 'Role', 'updated', rows);
  });
};
