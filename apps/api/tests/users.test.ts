import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createUsersRouter } from '../src/routes/users.js';
import { GitHubServiceError } from '../src/services/github.js';
import express from 'express';

function testApp(service: { getUser: (username: string) => Promise<unknown> }) {
  const app = express();
  app.use('/users', createUsersRouter(service as never));
  return app;
}

describe('GET /users/:username', () => {
  it('returns a normalized user profile', async () => {
    const getUser = vi.fn().mockResolvedValue({
      login: 'octocat',
      name: 'The Octocat',
      avatar: 'https://github.com/images/error/octocat_happy.gif',
      publicRepos: 8,
      topRepos: [],
    });
    const response = await request(testApp({ getUser })).get('/users/octocat');
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('The Octocat');
    expect(getUser).toHaveBeenCalledWith('octocat');
  });

  it('returns 404 for a missing GitHub user', async () => {
    const getUser = vi.fn().mockRejectedValue(
      new GitHubServiceError('GitHub user not found.', 404, 'USER_NOT_FOUND'),
    );
    const response = await request(testApp({ getUser })).get('/users/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('USER_NOT_FOUND');
  });

  it('validates malformed usernames', async () => {
    const response = await request(testApp({ getUser: vi.fn() })).get('/users/-invalid-');
    expect(response.status).toBe(400);
  });

  it('maps GitHub rate limits to 403', async () => {
    const getUser = vi.fn().mockRejectedValue(
      new GitHubServiceError('GitHub API rate limit exceeded.', 403, 'GITHUB_RATE_LIMIT'),
    );
    const response = await request(testApp({ getUser })).get('/users/octocat');
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('GITHUB_RATE_LIMIT');
  });
});
