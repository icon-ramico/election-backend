import express from 'express';
import compression from 'compression';
import { registerModules } from './modules.js';
import { notFound, errorHandler } from './errors.js';
import { auth } from './middlewares/auth.js';

// Builds the Express app: settings, compression, body parser, auth, all modules, then 404 and error handlers.
export function createApp() {
  const app = express();
  app.set('case sensitive routing', true);
  app.use(compression()); // gzip/deflate responses
  app.use(express.json());

  app.use(auth); // every route needs a token except those in middlewares/public_routes

  registerModules(app);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
