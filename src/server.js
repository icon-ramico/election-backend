import 'dotenv/config';
import { createApp } from './utils/app.js';

const APPPORT = process.env.APPPORT ?? 3000;

const app = createApp();

app.listen(APPPORT, err => {
  if (err) {
    console.error('Cannot listen on port %s: %s', APPPORT, err.code === 'EADDRINUSE' ? 'already in use (is another instance running?)' : err.message);
    process.exit(1);
  }

  if (typeof process.send === 'function') process.send('ready');

  console.clear();
  console.log('Server started on port %s', APPPORT);

  const { stack } = app.router;

  const routes = stack
    .reduce((acc, r) => {
      if (r?.route?.path)
        acc.push({ path: r.route.path.substring(5), method: Object.keys(r.route.methods).join(',').toUpperCase() });

      return acc;
    }, [])
    .reduce(
      (outAcc, route, _, self) =>
        Object.assign(outAcc, {
          [route.path]: self.reduce((inAcc, s) => {
            if (s.path === route.path) inAcc.push(s.method);

            return inAcc;
          }, []),
        }),
      {}
    );

  console.log('Number of routes: %i', stack.filter(s => 'handle' === s.name).length);

  const fixedMethods = Object.fromEntries(['POST', 'GET', 'PUT', 'DELETE', 'PATCH'].map(v => [v, v]));

  console.table(
    Object.keys(routes)
      .toSorted((a, b) => a.localeCompare(b))
      .reduce((acc, k) => {
        const methods = {};
        routes[k].forEach(r => (methods[r] = fixedMethods[r]));

        return { ...acc, [++Object.keys(acc).length]: { Path: k, ...methods } };
      }, {}),
    ['Path'].concat(Object.values(fixedMethods))
  );
});
