// Routes reachable without a token. Method + exact path (case-sensitive, like the router).
export const publicRoutes = [
  { method: 'POST', path: '/REST/users/login' },
];

export function isPublic(req) {
  return publicRoutes.some(r => r.method === req.method && r.path === req.path);
}
