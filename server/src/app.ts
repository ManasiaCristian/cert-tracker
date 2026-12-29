import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { Requirements, RuleError } from './requirements.ts';

/** Builds the app without starting it, so the tests can use their own database and port. */
export function createApp(db: DatabaseSync) {
  const requirements = new Requirements(db);
  const app = express();
  app.use(express.json());

  app.get('/api/requirements', (_request, response) => {
    response.json({ items: requirements.list(), progress: requirements.progress() });
  });

  app.put('/api/requirements/:id/evidence', (request, response) => {
    response.json(requirements.submitEvidence(Number(request.params.id), request.body?.evidenceUrl));
  });

  app.put('/api/requirements/:id/review', (request, response) => {
    response.json(requirements.review(Number(request.params.id), request.body?.approved));
  });

  // One place for errors: a broken rule has its own status, and broken JSON is a 400.
  // Anything else is a bug, so it is logged and the caller only sees a general message.
  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof RuleError) {
      response.status(error.httpStatus).json({ error: error.message });
    } else if (error instanceof SyntaxError) {
      response.status(400).json({ error: 'The request is not valid JSON' });
    } else {
      console.error(error);
      response.status(500).json({ error: 'Something went wrong' });
    }
  });

  return app;
}
