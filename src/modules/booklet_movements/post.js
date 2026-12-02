import { staffScope, staffAllowed } from '../../utils/scope.js';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { withTransaction } from '../../utils/transaction.js';
import { createBody } from './booklet_movements.schema.js';

// POST /REST/booklet_movements   body: [{ booklet_id, movement_type, to_staff_id, document_id }, ...] (1-500)
// History table: no PUT, no DELETE. In one transaction it logs the movements and updates each booklet:
//   Register  -> holder none,        custody Received
//   Hand over -> holder to_staff_id, custody Handed over
//   Return    -> holder none,        custody Received
//   Close     -> holder unchanged,   custody Closed
// A closed booklet cannot move again (409).
export default app => {
  app.post('/REST/booklet_movements', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = createBody.validate(req.body ?? []);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    // Scoped roles may move only booklets they hold, and hand over only inside their scope.
    const scope = await staffScope(req);
    if (scope !== null) {
      const held = await pool.query(`SELECT count(*)::int AS n FROM campaign."Booklets" WHERE id = ANY($1::int[]) AND staff_id = ANY($2::int[])`, [value.map((m) => m.booklet_id), scope]);
      if (held.rows[0].n !== new Set(value.map((m) => m.booklet_id)).size) return fail(res, 403, 'Forbidden.', 'Booklet outside your scope');
      if (!(await staffAllowed(req, value.filter((m) => m.to_staff_id != null).map((m) => m.to_staff_id)))) return fail(res, 403, 'Forbidden.', 'Staff member outside your scope');
    }

    const bookletIds = value.map(m => m.booklet_id);

    const result = await withTransaction(async db => {
      // Lock the booklets; find missing and closed ones.
      const current = await db.query(
        `SELECT b.id, s.name AS custody
         FROM campaign."Booklets" b
         JOIN campaign."Statuses" s ON s.id = b.custody_status_id
         WHERE b.id = ANY($1::int[])
         FOR UPDATE OF b`,
        [bookletIds]
      );
      if (current.rows.length !== new Set(bookletIds).size) return { status: 404, problem: 'Booklet not found' };
      const closed = current.rows.filter(r => r.custody.toLowerCase() === 'closed').map(r => r.id);
      if (closed.length) return { status: 409, problem: `Booklet(s) already closed: ${closed.join(', ')}` };

      const inserted = await db.query(
        `INSERT INTO campaign."Booklet_Movements" (booklet_id, to_staff_id, document_id, movement_type, created_by)
         SELECT t.booklet_id, t.to_staff_id, t.document_id, t.movement_type, $5
         FROM unnest($1::int[], $2::int[], $3::int[], $4::text[])
              AS t(booklet_id, to_staff_id, document_id, movement_type)
         RETURNING id, booklet_id, to_staff_id, document_id, movement_type, created_by, created_at`,
        [bookletIds, value.map(m => m.to_staff_id), value.map(m => m.document_id), value.map(m => m.movement_type), req.user.user_id]
      );

      await db.query(
        `WITH custody AS (
             SELECT s.id, s.name
             FROM campaign."Statuses" s
             JOIN campaign."Status_Groups" g ON g.id = s.status_group_id
             WHERE lower(g.name) = 'booklet custody'
         )
         UPDATE campaign."Booklets" b
         SET staff_id = CASE t.movement_type
                          WHEN 'Hand over' THEN t.to_staff_id
                          WHEN 'Close'     THEN b.staff_id
                          ELSE NULL
                        END,
             custody_status_id = (
                 SELECT c.id FROM custody c
                 WHERE lower(c.name) = CASE t.movement_type
                                         WHEN 'Hand over' THEN 'handed over'
                                         WHEN 'Close'     THEN 'closed'
                                         ELSE 'received'
                                       END
             )
         FROM unnest($1::int[], $2::int[], $3::text[]) AS t(booklet_id, to_staff_id, movement_type)
         WHERE b.id = t.booklet_id`,
        [bookletIds, value.map(m => m.to_staff_id), value.map(m => m.movement_type)]
      );

      return { rows: inserted.rows };
    });

    if (result.problem) return fail(res, result.status, result.status === 404 ? 'Booklet not found.' : 'Conflict.', result.problem);
    return ok(res, 'Booklet movement', 'recorded', result.rows, 201);
  });
};
