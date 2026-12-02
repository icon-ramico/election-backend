import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { fail } from '../respond.js';
import { isPublic } from './public_routes/index.js';
import { startActionLog } from '../actionLog.js';

const { JsonWebTokenError, TokenExpiredError } = jwt;

// Verifies the bare token sent in the TOKEN_KEY header (no "Bearer" scheme).
// On success: req.user = { user_id, role_id } (both parsed with radix 10), and the call is
// queued for nacl."Action_Logs" (utils/actionLog.js).
function verifyToken(req, res, next) {
  if (isPublic(req)) return next();

  const token = req.get(process.env.TOKEN_KEY);
  if (!token) return fail(res, 401, 'Unauthorized.', 'Missing token');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user_id = parseInt(payload.user_id, 10);
    const role_id = parseInt(payload.role_id, 10);

    if (Number.isNaN(user_id) || Number.isNaN(role_id)) return fail(res, 401, 'Unauthorized.', 'Invalid token payload');

    req.user = { user_id, role_id };
    startActionLog(req, res, routeName(req.path)); // logged even if the permission check refuses (403)
    return next();
  } catch (err) {
    // TokenExpiredError extends JsonWebTokenError, so check it first.
    if (err instanceof TokenExpiredError) return fail(res, 401, 'Unauthorized.', 'Token expired');
    if (err instanceof JsonWebTokenError) return fail(res, 401, 'Unauthorized.', 'Invalid token');
    return next(err);
  }
}

// Route name = last path segment after /REST/, matching nacl."Routes".name:
//   /REST/users -> users, /REST/users/logout -> logout, /REST/users/reset_password -> reset_password
function routeName(path) {
  return path.replace(/\/+$/, '').split('/').pop().toLowerCase();
}

// Checks req.user.role_id against nacl."Role_Permissions" (seeded by the 000 script).
// 403 when the role has no permission for this route + method.
async function checkPermission(req, res, next) {
  if (isPublic(req)) return next();

  const { rows } = await pool.query(
    `SELECT 1
     FROM nacl."Role_Permissions" p
     JOIN nacl."Route_Methods" rm ON rm.id = p.route_method_id
     JOIN nacl."Routes" r ON r.id = rm.route_id
     WHERE p.role_id = $1
       AND lower(r.name) = $2
       AND rm.method = $3
     LIMIT 1`,
    [req.user.role_id, routeName(req.path), req.method]
  );

  if (rows.length === 0) return fail(res, 403, 'Forbidden.', 'Your role has no permission for this route');
  return next();
}

// 1. valid, unexpired token   2. role allowed on route + method
export const auth = [verifyToken, checkPermission];
