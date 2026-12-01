import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './status_groups.schema.js';

// POST /REST/status_groups   body: { name }
export default app => {
  app.post('/REST/status_groups', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO campaign."Status_Groups" (name)
       VALUES ($1)
       RETURNING id, name`,
      [value.name ?? null]
    );

    return ok(res, 'Status group', 'created', rows, 201);
  });
};
