import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { createBody } from './areas.schema.js';

// POST /REST/areas   body: { name, name_ar, latitude, longitude, created_by }
export default app => {
  app.post('/REST/areas', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `INSERT INTO campaign."Areas" (name, name_ar, latitude, longitude, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, name_ar, latitude, longitude, created_by, created_at`,
      [value.name ?? null, value.name_ar ?? null, value.latitude ?? null, value.longitude ?? null, value.created_by ?? null]
    );

    return ok(res, 'Area', 'created', rows, 201);
  });
};
