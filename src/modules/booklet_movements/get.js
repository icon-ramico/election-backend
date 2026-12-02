import { staffScope } from '../../utils/scope.js';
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

    // Scoped roles see movements of booklets held in their scope or handed to it.
    const scope = await staffScope(req);
    const { rows } = await pool.query(
      `SELECT id, booklet_id, to_staff_id, document_id, movement_type, created_by, created_at
       FROM campaign."Booklet_Movements"
       WHERE ($1::int IS NULL OR id = $1)
         AND ($2::int IS NULL OR booklet_id = $2)
         AND ($3::int[] IS NULL
              OR to_staff_id = ANY($3)
              OR booklet_id IN (SELECT b.id FROM campaign."Booklets" b WHERE b.staff_id = ANY($3)))
       ORDER BY id`,
      [value.id ?? null, value.booklet_id ?? null, scope]
    );

    return ok(res, 'Booklet movement', 'retrieved', rows);
  });
};
