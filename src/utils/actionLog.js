import { pool } from './db.js';

// Action log (nacl."Action_Logs"): one row per call that carries a valid token,
// including calls refused with 403. Written after the response is sent, so a failed
// write never changes or delays the response; it is only printed to the console.
// Rows are skipped when the route + method is not in nacl."Route_Methods" (e.g. a 404 path).

const SECRET = /pass(word)?|token|secret/i;

// Copy of the body with secrets replaced by "***" (any depth).
function mask(value) {
  if (Array.isArray(value)) return value.map(mask);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, SECRET.test(k) ? '***' : mask(v)]));
  return value;
}

const empty = (o) => !o || (typeof o === 'object' && Object.keys(o).length === 0);

function bodyOf(req) {
  let body = mask(req.body);
  // Uploads (multer): keep the file's name, type and size, never its content.
  if (req.file) body = { ...(empty(body) ? {} : body), file: { name: req.file.originalname, type: req.file.mimetype, size: req.file.size } };
  return empty(body) ? null : body;
}

// Call once the token is verified. routeName = last path segment (as in Role_Permissions).
export function startActionLog(req, res, routeName) {
  const method = req.method;
  const query = empty(req.query) ? null : { ...req.query };
  res.on('finish', () => {
    pool.query(
      `INSERT INTO nacl."Action_Logs" (user_id, route_method_id, query, body, status_code)
       SELECT $1, rm.id, $4::jsonb, $5::jsonb, $6
       FROM nacl."Route_Methods" rm
       JOIN nacl."Routes" r ON r.id = rm.route_id
       WHERE lower(r.name) = $2 AND rm.method = $3
       LIMIT 1`,
      [req.user.user_id, routeName, method, query && JSON.stringify(query), JSON.stringify(bodyOf(req)), res.statusCode]
    ).catch((err) => console.error(`Action log not written (${method} ${req.originalUrl}):`, err.message));
  });
}

// User logins (nacl."User_Logins", migration 014): one row per successful login.
export function logLogin(user_id) {
  pool.query('INSERT INTO nacl."User_Logins" (user_id) VALUES ($1)', [user_id])
    .catch((err) => console.error(`Login not logged (user ${user_id}):`, err.message));
}
