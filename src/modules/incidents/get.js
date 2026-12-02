import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/incidents        all rows
// GET /REST/incidents?id=5   one row ([] when it does not exist)
export default app => {
  app.get('/REST/incidents', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, staff_id, document_id, status_id, description, created_by, created_at
           FROM campaign."Incidents"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, staff_id, document_id, status_id, description, created_by, created_at
           FROM campaign."Incidents"
           ORDER BY id`
        );

    return ok(res, 'Incident', 'retrieved', rows);
  });
};
