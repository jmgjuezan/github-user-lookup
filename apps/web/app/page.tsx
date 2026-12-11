'use client';

import { FormEvent, useState } from 'react';
import type { GitHubUserLookupResponse } from '@repo/types';
import { Button, Card, Input } from '@repo/ui';
import { ApiClientError, lookupUser } from '@/lib/api';

function friendlyError(error: unknown) {
  if (error instanceof ApiClientError) {
    if (error.status === 404) return 'We could not find that GitHub user. Check the username and try again.';
    if (error.code === 'GITHUB_RATE_LIMIT') return 'GitHub rate limit reached. Please wait a little and try again.';
    if (error.status === 0) return 'The API is unavailable. Make sure the backend is running.';
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

export default function HomePage() {
  const [username, setUsername] = useState('octocat');
  const [profile, setProfile] = useState<GitHubUserLookupResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = username.trim();
    if (!normalized) {
      setError('Enter a GitHub username to search.');
      return;
    }

    setLoading(true);
    setError('');
    setProfile(null);
    try {
      setProfile(await lookupUser(normalized));
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-5 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            GITHUB PROFILE EXPLORER
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Discover GitHub profiles.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-500">
            Search a username to explore their profile and most-starred public repositories.
          </p>
        </header>

        <Card className="p-3 sm:p-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="username">GitHub username</label>
            <Input
              id="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter a GitHub username"
              autoComplete="off"
              disabled={loading}
            />
            <Button type="submit" disabled={loading} className="min-w-36">
              {loading ? 'Searching…' : 'Search user'}
            </Button>
          </form>
        </Card>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-10 flex items-center justify-center gap-3 text-sm text-slate-500" aria-live="polite">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
            Fetching GitHub profile and repositories…
          </div>
        )}

        {profile && !loading && (
          <section className="mt-8 space-y-6" aria-live="polite">
            <Card className="flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left">
              {/* GitHub avatar is supplied by GitHub's public API. */}
              <img
                src={profile.avatar}
                alt={`${profile.login} avatar`}
                className="h-24 w-24 rounded-full border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-500">@{profile.login}</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-950">{profile.name}</h2>
                <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  {profile.publicRepos.toLocaleString()} public repositories
                </p>
              </div>
              <a
                href={`https://github.com/${encodeURIComponent(profile.login)}`}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-950"
              >
                View profile ↗
              </a>
            </Card>

            <div>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-950">Top repositories</h3>
                  <p className="mt-1 text-sm text-slate-500">Ranked by stars across public repositories</p>
                </div>
                <span className="text-sm text-slate-400">Top 5</span>
              </div>

              {profile.topRepos.length === 0 ? (
                <Card className="p-6 text-center text-sm text-slate-500">
                  This user has no public repositories yet.
                </Card>
              ) : (
                <div className="grid gap-3">
                  {profile.topRepos.map((repo, index) => (
                    <Card key={repo.id} className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-400">0{index + 1}</span>
                            <a
                              href={repo.htmlUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="break-all font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
                            >
                              {repo.name}
                            </a>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {repo.description || 'No description provided.'}
                          </p>
                          {repo.language && (
                            <span className="mt-3 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                              {repo.language}
                            </span>
                          )}
                        </div>
                        <div className="shrink-0 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                          ★ {repo.stars.toLocaleString()}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <footer className="mt-14 text-center text-xs text-slate-400">
          Built with Next.js, Express, TypeScript and Turborepo.
        </footer>
      </div>
    </main>
  );
}
