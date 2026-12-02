import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { actionLogsQuery, day } from '../../utils/logQuery.js';

// GET /REST/action_logs  (read only; Developer and System Admin — migration 015)
//   ?user_id= &route= &method= &status=<code>|errors|ok &from=YYYY-MM-DD &to=YYYY-MM-DD &before_id= &limit= (≤500, default 100)
// Newest first. Each row: id, created_at, user_id, user_name, email, route, method, status_code, query, body.
export default function register(app) {
  app.get('/REST/action_logs', async (req, res) => {
    const { error, value: v } = actionLogsQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);
    const code = typeof v.status === 'number' ? v.status : null;
    const kind = typeof v.status === 'string' ? v.status : null;

    const { rows } = await pool.query(
      `SELECT a.id, a.created_at, a.user_id, u.first_name || ' ' || u.last_name AS user_name, u.email,
              r.name AS route, rm.method, a.status_code, a.query, a.body
       FROM nacl."Action_Logs" a
       JOIN nacl."Users" u          ON u.id = a.user_id
       JOIN nacl."Route_Methods" rm ON rm.id = a.route_method_id
       JOIN nacl."Routes" r         ON r.id = rm.route_id
       WHERE ($1::int  IS NULL OR a.user_id = $1)
         AND ($2::text IS NULL OR lower(r.name) = $2)
         AND ($3::text IS NULL OR rm.method = $3)
         AND ($4::int  IS NULL OR a.status_code = $4)
         AND ($5::text IS NULL OR ($5 = 'errors' AND a.status_code >= 400) OR ($5 = 'ok' AND a.status_code < 400))
         AND ($6::date IS NULL OR a.created_at >= $6::date)
         AND ($7::date IS NULL OR a.created_at < $7::date + 1)
         AND ($8::int8 IS NULL OR a.id < $8)
       ORDER BY a.id DESC
       LIMIT $9`,
      [v.user_id ?? null, v.route ?? null, v.method ?? null, code, kind, day(v.from), day(v.to), v.before_id ?? null, v.limit]
    );
    return ok(res, 'Action log', 'retrieved', rows);
  });
}
