import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './screen_groups.schema.js';

// POST /REST/screen_groups   body: { name, name_ar, sort_order }
export default app => {
  app.post('/REST/screen_groups', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO nacl."Screen_Groups" (name, name_ar, sort_order)
       VALUES ($1, $2, $3)
       RETURNING id, name, name_ar, sort_order`,
      [value.name ?? null, value.name_ar ?? null, value.sort_order ?? null]
    );

    return ok(res, 'Screen group', 'created', rows, 201);
  });
};
