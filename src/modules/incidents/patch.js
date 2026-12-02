import { rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { incidentStatusId } from '../../utils/incidentStatus.js';
import { resolveBody } from './incidents.schema.js';

// PATCH /REST/incidents?id=5   body: { resolution }
// Resolves an open incident: status -> Resolved, resolved_by from the token, resolved_at now.
export default app => {
  app.patch('/REST/incidents', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = resolveBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Incidents"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Incident not found.', 'Not found');

    const resolved = await incidentStatusId(pool, 'Resolved');
    if (!resolved) return fail(res, 500, 'Server error.', 'Incident status "Resolved" is missing');

    const { rows } = await pool.query(
      `UPDATE campaign."Incidents"
       SET status_id = $1,
           resolution = $2,
           resolved_by = $3,
           resolved_at = LOCALTIMESTAMP(0)
       WHERE id = $4 AND resolved_at IS NULL
       RETURNING id, staff_id, document_id, status_id, description, resolution, resolved_by, resolved_at, created_by, created_at`,
      [resolved, value.resolution, req.user.user_id, q.value.id]
    );

    if (rows.length === 0) return fail(res, 409, 'Incident already resolved.', 'Already resolved');
    return ok(res, 'Incident', 'resolved', rows);
  });
};
