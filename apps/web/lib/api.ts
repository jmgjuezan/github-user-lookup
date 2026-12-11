import type { ApiErrorResponse, GitHubUserLookupResponse } from '@repo/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function lookupUser(username: string): Promise<GitHubUserLookupResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/users/${encodeURIComponent(username)}`, {
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError('Cannot connect to the lookup API. Please try again shortly.', 0, 'API_UNREACHABLE');
  }

  const payload = (await response.json().catch(() => null)) as
    | GitHubUserLookupResponse
    | ApiErrorResponse
    | null;

  if (!response.ok) {
    const errorPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      errorPayload?.error?.message ?? 'Something went wrong. Please try again.',
      response.status,
      errorPayload?.error?.code ?? 'UNKNOWN_ERROR',
    );
  }

  return payload as GitHubUserLookupResponse;
}
