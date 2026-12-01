import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/allocation_types        all rows
// GET /REST/allocation_types?id=5   one row
export default app => {
  app.get('/REST/allocation_types', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, name, name_ar
           FROM campaign."Allocation_Types"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, name, name_ar
           FROM campaign."Allocation_Types"
           ORDER BY id`
        );

    if (value.id && rows.length === 0) return fail(res, 404, 'Allocation type not found.', 'Not found');
    return ok(res, 'Allocation type', 'retrieved', rows);
  });
};
