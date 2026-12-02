import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './incidents.schema.js';

// PUT /REST/incidents?id=5   body: { staff_id, document_id, status_id, description }   (full update)
export default app => {
  app.put('/REST/incidents', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    if (!(await statusesInGroup(pool, [value.status_id], 'Incident')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Incident status');

    const { rows } = await pool.query(
      `UPDATE campaign."Incidents"
       SET staff_id = $1,
           document_id = $2,
           status_id = $3,
           description = $4
       WHERE id = $5
       RETURNING id, staff_id, document_id, status_id, description, created_by, created_at`,
      [value.staff_id, value.document_id, value.status_id, value.description, q.value.id]
    );

    if (rows.length === 0) return fail(res, 404, 'Incident not found.', 'Not found');
    return ok(res, 'Incident', 'updated', rows);
  });
};
