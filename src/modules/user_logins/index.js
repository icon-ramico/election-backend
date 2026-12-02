import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { userLoginsQuery, day } from '../../utils/logQuery.js';

// GET /REST/user_logins  (read only; Developer and System Admin — migration 015)
//   ?user_id= &from=YYYY-MM-DD &to=YYYY-MM-DD &before_id= &limit= (≤500, default 100)
// Newest first. Each row: id, created_at, user_id, user_name, email, role_name, role_name_ar.
export default function register(app) {
  app.get('/REST/user_logins', async (req, res) => {
    const { error, value: v } = userLoginsQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `SELECT l.id, l.created_at, l.user_id, u.first_name || ' ' || u.last_name AS user_name, u.email,
              ro.name AS role_name, ro.name_ar AS role_name_ar
       FROM nacl."User_Logins" l
       JOIN nacl."Users" u  ON u.id = l.user_id
       JOIN nacl."Roles" ro ON ro.id = u.role_id
       WHERE ($1::int  IS NULL OR l.user_id = $1)
         AND ($2::date IS NULL OR l.created_at >= $2::date)
         AND ($3::date IS NULL OR l.created_at < $3::date + 1)
         AND ($4::int8 IS NULL OR l.id < $4)
       ORDER BY l.id DESC
       LIMIT $5`,
      [v.user_id ?? null, day(v.from), day(v.to), v.before_id ?? null, v.limit]
    );
    return ok(res, 'User login', 'retrieved', rows);
  });
}
