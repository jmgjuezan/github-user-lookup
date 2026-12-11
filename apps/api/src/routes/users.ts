import { Router } from 'express';
import { z } from 'zod';
import { GitHubService, GitHubServiceError, githubService } from '../services/github.js';

const usernameSchema = z.string().min(1).max(39).regex(/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/);

export function createUsersRouter(service: Pick<GitHubService, 'getUser'> = githubService) {
  const router = Router();

  router.get('/:username', async (req, res) => {
    const parsed = usernameSchema.safeParse(req.params.username);
    if (!parsed.success) {
      res.status(400).json({
        error: { code: 'INVALID_USERNAME', message: 'Please provide a valid GitHub username.' },
      });
      return;
    }

    try {
      res.json(await service.getUser(parsed.data));
    } catch (error) {
      if (error instanceof GitHubServiceError) {
        res.status(error.statusCode).json({
          error: { code: error.code, message: error.message },
        });
        return;
      }
      res.status(500).json({
        error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' },
      });
    }
  });

  return router;
}
