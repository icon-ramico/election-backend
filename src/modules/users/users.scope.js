// Scope middleware: the only Users columns any route may return.
// Never password_hash, never is_logged_in.
export const userColumns = ['id', 'role_id', 'first_name', 'last_name', 'email'];

export function usersScope(req, res, next) {
  req.columns = userColumns.join(', ');
  next();
}
