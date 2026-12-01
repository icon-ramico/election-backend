import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './allocation_types.schema.js';

// POST /REST/allocation_types   body: { name, name_ar }
export default app => {
  app.post('/REST/allocation_types', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO campaign."Allocation_Types" (name, name_ar)
       VALUES ($1, $2)
       RETURNING id, name, name_ar`,
      [value.name ?? null, value.name_ar ?? null]
    );

    return ok(res, 'Allocation type', 'created', rows, 201);
  });
};
