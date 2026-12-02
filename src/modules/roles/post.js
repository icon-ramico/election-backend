import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './roles.schema.js';

// POST /REST/roles   body: { screen_id, name, name_ar, data_scope }
export default app => {
  app.post('/REST/roles', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO nacl."Roles" (screen_id, name, name_ar, data_scope)
       VALUES (COALESCE($1, (SELECT id FROM nacl."Screens" WHERE path = '/')), $2, $3, $4)
       RETURNING id, screen_id, name, name_ar, data_scope`,
      [value.screen_id ?? null, value.name ?? null, value.name_ar ?? null, value.data_scope]
    );

    return ok(res, 'Role', 'created', rows, 201);
  });
};
