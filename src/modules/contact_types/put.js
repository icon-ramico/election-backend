import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { createBody } from './contact_types.schema.js';

// PUT /REST/contact_types?id=5   body: { name, name_ar }
export default app => {
  app.put('/REST/contact_types', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `UPDATE nacl."Contact_Types"
       SET name = $1,
           name_ar = $2
       WHERE id = $3
       RETURNING id, name, name_ar`,
      [value.name ?? null, value.name_ar ?? null, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Contact type not found.', 'Not found');
    return ok(res, 'Contact type', 'updated', rows);
  });
};
