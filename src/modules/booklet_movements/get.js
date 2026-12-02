import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from './booklet_movements.schema.js';

// GET /REST/booklet_movements               all rows
// GET /REST/booklet_movements?id=5          one row ([] when it does not exist)
// GET /REST/booklet_movements?booklet_id=3  one booklet's history, oldest first
export default app => {
  app.get('/REST/booklet_movements', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const where = value.id ? 'WHERE id = $1' : value.booklet_id ? 'WHERE booklet_id = $1' : '';
    const params = value.id ? [value.id] : value.booklet_id ? [value.booklet_id] : [];

    const { rows } = await pool.query(
      `SELECT id, booklet_id, to_staff_id, document_id, movement_type, created_by, created_at
       FROM campaign."Booklet_Movements"
       ${where}
       ORDER BY id`,
      params
    );

    return ok(res, 'Booklet movement', 'retrieved', rows);
  });
};
