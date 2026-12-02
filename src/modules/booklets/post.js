import { staffScope, staffAllowed, rowAllowed } from '../../utils/scope.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { withTransaction } from '../../utils/transaction.js';
import { createBody } from './booklets.schema.js';
import { checkStatuses } from './checks.js';

// POST /REST/booklets   body: [{ staff_id, work_status_id, custody_status_id, booklet_no, pages_count }, ...] (1-500)
// Bulk insert in one statement; never deletes. created_by from the token.
export default app => {
  app.post('/REST/booklets', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? []);
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    if (!(await staffAllowed(req, value.map((r) => r.staff_id)))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');

    const result = await withTransaction(async db => {
      const problem = await checkStatuses(db, value);
      if (problem) return { problem };

      const inserted = await db.query(
        `INSERT INTO campaign."Booklets" (staff_id, work_status_id, custody_status_id, booklet_no, pages_count, created_by)
         SELECT t.staff_id, t.work_status_id, t.custody_status_id, t.booklet_no, t.pages_count, $6
         FROM unnest($1::int[], $2::int2[], $3::int2[], $4::text[], $5::int2[])
              AS t(staff_id, work_status_id, custody_status_id, booklet_no, pages_count)
         RETURNING id, staff_id, work_status_id, custody_status_id, booklet_no, pages_count, created_by, created_at`,
        [
          value.map(b => b.staff_id),
          value.map(b => b.work_status_id),
          value.map(b => b.custody_status_id),
          value.map(b => b.booklet_no),
          value.map(b => b.pages_count),
          req.user.user_id,
        ]
      );
      return { rows: inserted.rows };
    });

    if (result.problem) return fail(res, 400, 'Invalid value.', result.problem);
    return ok(res, 'Booklet', 'created', result.rows, 201);
  });
};
