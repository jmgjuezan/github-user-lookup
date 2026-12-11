import type { GitHubRepository, GitHubUserLookupResponse } from '@repo/types';

const API_BASE = 'https://api.github.com';

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

export class GitHubServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'GitHubServiceError';
  }
}

type FetchLike = typeof fetch;

export class GitHubService {
  constructor(
    private readonly token = process.env.GITHUB_TOKEN ?? '',
    private readonly apiVersion = process.env.GITHUB_API_VERSION ?? '2026-03-10',
    private readonly fetchImpl: FetchLike = fetch,
  ) {}

  private async request<T>(url: string): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': this.apiVersion,
          'User-Agent': 'github-user-lookup',
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        },
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new GitHubServiceError('Unable to reach GitHub. Please try again.', 502, 'GITHUB_NETWORK_ERROR');
    }

    if (!response.ok) {
      if (response.status === 404) {
        throw new GitHubServiceError('GitHub user not found.', 404, 'USER_NOT_FOUND');
      }

      const remaining = response.headers.get('x-ratelimit-remaining');
      const isRateLimited =
        response.status === 429 ||
        (response.status === 403 &&
          (remaining === '0' || response.headers.has('retry-after')));

      if (isRateLimited) {
        const reset = response.headers.get('x-ratelimit-reset');
        const retryAfter = response.headers.get('retry-after');
        const retryMessage = retryAfter
          ? ` Retry after ${retryAfter} seconds.`
          : reset
            ? ` Rate limit resets at ${new Date(Number(reset) * 1000).toISOString()}.`
            : '';
        throw new GitHubServiceError(
          `GitHub API rate limit exceeded.${retryMessage}`,
          response.status === 429 ? 429 : 403,
          'GITHUB_RATE_LIMIT',
        );
      }

      if (response.status === 403) {
        throw new GitHubServiceError('GitHub denied the request. Check API access and permissions.', 403, 'GITHUB_FORBIDDEN');
      }

      throw new GitHubServiceError(
        `GitHub returned an upstream error (${response.status}).`,
        502,
        'GITHUB_UPSTREAM_ERROR',
      );
    }

    return (await response.json()) as T;
  }

  async getUser(username: string): Promise<GitHubUserLookupResponse> {
    const encodedUsername = encodeURIComponent(username);
    const user = await this.request<GitHubUser>(`${API_BASE}/users/${encodedUsername}`);

    // Fetch every page: GitHub's stars sort is useful, but complete pagination
    // ensures the top five are accurate even when repositories span many pages.
    const repositories: GitHubRepo[] = [];
    for (let page = 1; ; page += 1) {
      const pageRepos = await this.request<GitHubRepo[]>(
        `${API_BASE}/users/${encodedUsername}/repos?per_page=100&page=${page}&sort=stars&direction=desc`,
      );
      repositories.push(...pageRepos);
      if (pageRepos.length < 100) break;
    }

    const topRepos: GitHubRepository[] = repositories
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 5)
      .map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        htmlUrl: repo.html_url,
        stars: repo.stargazers_count,
        language: repo.language,
        fork: repo.fork,
      }));

    return {
      login: user.login,
      name: user.name?.trim() || user.login,
      avatar: user.avatar_url,
      publicRepos: user.public_repos,
      topRepos,
    };
  }
}

export const githubService = new GitHubService();
