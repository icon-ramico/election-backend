import express from 'express';
import { registerModules } from './modules.js';
import { notFound, errorHandler } from './errors.js';

// Builds the Express app: settings, body parser, all modules, then 404 and error handlers.
export function createApp() {
  const app = express();
  app.set('case sensitive routing', true);
  app.use(express.json());

  registerModules(app);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
