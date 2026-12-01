import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './statuses.schema.js';

// PUT /REST/statuses?id=5   body: { status_group_id, name, name_ar, color, sort_order }
export default app => {
  app.put('/REST/statuses', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE campaign."Statuses"
       SET status_group_id = $1,
           name = $2,
           name_ar = $3,
           color = $4,
           sort_order = $5
       WHERE id = $6
       RETURNING id, status_group_id, name, name_ar, color, sort_order`,
      [value.status_group_id ?? null, value.name ?? null, value.name_ar ?? null, value.color ?? null, value.sort_order ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Status not found.', 'Not found');
    return ok(res, 'Status', 'updated', rows);
  });
};
