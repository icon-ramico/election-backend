import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './screen_groups.schema.js';

// PUT /REST/screen_groups?id=5   body: { name, name_ar, sort_order }
export default app => {
  app.put('/REST/screen_groups', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Screen_Groups"
       SET name = $1,
           name_ar = $2,
           sort_order = $3
       WHERE id = $4
       RETURNING id, name, name_ar, sort_order`,
      [value.name ?? null, value.name_ar ?? null, value.sort_order ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Screen group not found.', 'Not found');
    return ok(res, 'Screen group', 'updated', rows);
  });
};
