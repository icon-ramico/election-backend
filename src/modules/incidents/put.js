import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { incidentStatusId } from '../../utils/incidentStatus.js';
import { body } from './incidents.schema.js';

// PUT /REST/incidents?id=5   body: { staff_id, document_id, status_id, description }   (full update; cannot resolve, use PATCH; Open reopens)
export default app => {
  app.put('/REST/incidents', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await rowAllowed(req, 'campaign."Incidents"', 'staff_id = ANY($2)', q.value.id))) return fail(res, 404, 'Incident not found.', 'Not found');
    if (value.staff_id != null && !(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Incident')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Incident status');

    // Resolving goes through PATCH (it records who and when). PUT keeps a resolved incident
    // resolved, or reopens it (Open clears the resolution).
    const resolved = await incidentStatusId(pool, 'Resolved');
    const { rows: cur } = await pool.query('SELECT status_id FROM campaign."Incidents" WHERE id = $1', [q.value.id]);
    if (value.status_id === resolved && cur[0]?.status_id !== resolved)
      return fail(res, 400, 'Invalid value.', 'Use PATCH /REST/incidents to resolve an incident');

    const { rows } = await pool.query(
      `UPDATE campaign."Incidents"
       SET staff_id = $1,
           document_id = $2,
           status_id = $3,
           description = $4,
           resolution  = CASE WHEN $3 = $6::int2 THEN resolution  END,
           resolved_by = CASE WHEN $3 = $6::int2 THEN resolved_by END,
           resolved_at = CASE WHEN $3 = $6::int2 THEN resolved_at END
       WHERE id = $5
       RETURNING id, staff_id, document_id, status_id, description, resolution, resolved_by, resolved_at, created_by, created_at`,
      [value.staff_id, value.document_id, value.status_id, value.description, q.value.id, resolved]
    );

    if (rows.length === 0) return fail(res, 404, 'Incident not found.', 'Not found');
    return ok(res, 'Incident', 'updated', rows);
  });
};
