import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { body } from './incidents.schema.js';

// POST /REST/incidents   body: { staff_id, document_id, status_id, description }   (created_by from the token)
export default app => {
  app.post('/REST/incidents', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = body.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await staffAllowed(req, [value.staff_id]))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    if (!(await statusesInGroup(pool, [value.status_id], 'Incident')))
      return fail(res, 400, 'Invalid value.', 'status_id must be a Incident status');

    const { rows } = await pool.query(
      `INSERT INTO campaign."Incidents" (staff_id, document_id, status_id, description, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, staff_id, document_id, status_id, description, resolution, resolved_by, resolved_at, created_by, created_at`,
      [value.staff_id, value.document_id, value.status_id, value.description, req.user.user_id]
    );

    return ok(res, 'Incident', 'created', rows, 201);
  });
};
