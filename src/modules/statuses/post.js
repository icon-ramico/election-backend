import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './statuses.schema.js';

// POST /REST/statuses   body: { status_group_id, name, name_ar, color, sort_order }
export default app => {
  app.post('/REST/statuses', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO campaign."Statuses" (status_group_id, name, name_ar, color, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, status_group_id, name, name_ar, color, sort_order`,
      [value.status_group_id ?? null, value.name ?? null, value.name_ar ?? null, value.color ?? null, value.sort_order ?? null]
    );

    return ok(res, 'Status', 'created', rows, 201);
  });
};
