import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './roles.schema.js';

// POST /REST/roles   body: { screen_id, name, name_ar }
export default app => {
  app.post('/REST/roles', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO nacl."Roles" (screen_id, name, name_ar)
       VALUES (COALESCE($1, (SELECT id FROM nacl."Screens" WHERE path = '/overview')), $2, $3)
       RETURNING id, screen_id, name, name_ar`,
      [value.screen_id ?? null, value.name ?? null, value.name_ar ?? null]
    );

    return ok(res, 'Role', 'created', rows, 201);
  });
};
