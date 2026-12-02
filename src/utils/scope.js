import { pool } from './db.js';

// Row scope of the caller, from nacl."Roles".data_scope (migration 012):
//   all  -> null (no filter)
//   team -> the caller's staff row + the delegates under it
//   own  -> the caller's staff row only
// A team/own user without a staff row sees nothing ([]). Cached on the request.
export async function staffScope(req) {
  if (req.staffScope !== undefined) return req.staffScope;
  const { rows } = await pool.query(
    `SELECT r.data_scope, s.id AS staff_id
     FROM nacl."Roles" r
     LEFT JOIN campaign."Staff" s ON s.user_id = $1
     WHERE r.id = $2`,
    [req.user.user_id, req.user.role_id]
  );
  const scope = rows[0]?.data_scope ?? 'own';
  const me = rows[0]?.staff_id ?? null;
  let ids = null;
  if (scope === 'own') ids = me ? [me] : [];
  else if (scope === 'team') {
    const team = me
      ? await pool.query(`SELECT id FROM campaign."Staff" WHERE id = $1 OR supervisor_id = $1`, [me])
      : { rows: [] };
    ids = team.rows.map((r) => r.id);
  }
  req.staffScope = ids;
  return ids;
}

// True when every given staff id is inside the caller's scope (null/undefined ids are refused when scoped).
export async function staffAllowed(req, staffIds) {
  const ids = await staffScope(req);
  if (ids === null) return true;
  return staffIds.every((id) => id != null && ids.includes(Number(id)));
}

// True when row `id` of `table` is inside the caller's scope; `cond` uses $2 as the staff id array.
export async function rowAllowed(req, table, cond, id) {
  const ids = await staffScope(req);
  if (ids === null) return true;
  const { rows } = await pool.query(`SELECT 1 FROM ${table} WHERE id = $1 AND (${cond})`, [id, ids]);
  return rows.length > 0;
}
