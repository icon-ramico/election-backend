import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './allocation_types.schema.js';

// PUT /REST/allocation_types?id=5   body: { name, name_ar }
export default app => {
  app.put('/REST/allocation_types', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE campaign."Allocation_Types"
       SET name = $1,
           name_ar = $2
       WHERE id = $3
       RETURNING id, name, name_ar`,
      [value.name ?? null, value.name_ar ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Allocation type not found.', 'Not found');
    return ok(res, 'Allocation type', 'updated', rows);
  });
};
