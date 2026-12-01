import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/contact_types        all rows
// GET /REST/contact_types?id=5   one row
export default app => {
  app.get('/REST/contact_types', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name, name_ar
           FROM nacl."Contact_Types"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name, name_ar
           FROM nacl."Contact_Types"
           ORDER BY id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Contact type not found.', 'Not found');
    return ok(res, 'Contact type', 'retrieved', rows);
  });
};
