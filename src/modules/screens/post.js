import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './screens.schema.js';

// POST /REST/screens   body: { screen_group_id, name, name_ar, path, sort_order }
export default app => {
  app.post('/REST/screens', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO nacl."Screens" (screen_group_id, name, name_ar, path, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, screen_group_id, name, name_ar, path, sort_order`,
      [value.screen_group_id ?? null, value.name ?? null, value.name_ar ?? null, value.path ?? null, value.sort_order ?? null]
    );

    return ok(res, 'Screen', 'created', rows, 201);
  });
};
