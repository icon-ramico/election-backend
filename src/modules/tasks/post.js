import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { withTransaction } from '../../utils/transaction.js';
import { statusesInGroup } from '../../utils/statuses.js';
import { createBody } from './tasks.schema.js';

// POST /REST/tasks   body: [{ staff_id, status_id, title, details, due_date }, ...] (1-500)
// Bulk insert in one statement; never deletes. created_by from the token.
export default app => {
  app.post('/REST/tasks', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? []);
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await staffAllowed(req, value.map((r) => r.staff_id)))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    const rows = await withTransaction(async db => {
      if (!(await statusesInGroup(db, value.map(t => t.status_id), 'Task'))) return null;

      const inserted = await db.query(
        `INSERT INTO campaign."Tasks" (staff_id, status_id, title, details, due_date, created_by)
         SELECT t.staff_id, t.status_id, t.title, t.details, t.due_date, $6
         FROM unnest($1::int[], $2::int2[], $3::text[], $4::text[], $5::date[])
              AS t(staff_id, status_id, title, details, due_date)
         RETURNING id, staff_id, status_id, title, details, due_date, created_by, created_at`,
        [
          value.map(t => t.staff_id),
          value.map(t => t.status_id),
          value.map(t => t.title),
          value.map(t => t.details || null),
          value.map(t => t.due_date),
          req.user.user_id,
        ]
      );
      return inserted.rows;
    });

    if (!rows) return fail(res, 400, 'Invalid value.', 'status_id must be a Task status');
    return ok(res, 'Task', 'created', rows, 201);
  });
};
