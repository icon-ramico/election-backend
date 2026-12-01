import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { updateBody } from './areas.schema.js';

// PUT /REST/areas?id=5   body: { name, name_ar, latitude, longitude }
export default app => {
  app.put('/REST/areas', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = updateBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE campaign."Areas"
       SET name = $1,
           name_ar = $2,
           latitude = $3,
           longitude = $4
       WHERE id = $5
       RETURNING id, name, name_ar, latitude, longitude, created_by, created_at`,
      [value.name ?? null, value.name_ar ?? null, value.latitude ?? null, value.longitude ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Area not found.', 'Not found');
    return ok(res, 'Area', 'updated', rows);
  });
};
