# GitHub User Lookup

A TypeScript monorepo built with pnpm workspaces and Turborepo v2. It contains a Next.js App Router frontend, an Express REST API, and shared UI/types/config packages.

## Requirements

- Node.js 20+
- pnpm 9+
- Optional: GitHub personal access token (recommended for higher API rate limits)

## Workspace layout

```text
apps/web       Next.js App Router frontend (http://localhost:3000)
apps/api       Express API (http://localhost:4000)
packages/ui    Shared React UI primitives
packages/types Shared API request/response contracts
packages/config Shared TypeScript, ESLint and Prettier configuration
```

## Install

From the repository root:

```bash
corepack enable
corepack prepare pnpm@9.15.5 --activate
pnpm install
```

## Environment

Copy the API example file:

```bash
cp apps/api/.env.example apps/api/.env
```

Windows PowerShell:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env`:

```dotenv
PORT=4000
WEB_ORIGIN=http://localhost:3000
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_API_VERSION=2026-03-10
```

`GITHUB_TOKEN` is optional. Without a token, GitHub applies its unauthenticated rate limit. Never commit `.env` or expose the token to the browser. The frontend API URL defaults to `http://localhost:4000`; set `NEXT_PUBLIC_API_URL` in `apps/web/.env.local` only if your API uses a different URL.

## Start development

Run both apps concurrently through Turborepo:

```bash
pnpm dev
```

- Web: http://localhost:3000
- API health: http://localhost:4000/health
- Example lookup: http://localhost:4000/users/octocat
- Postman Collection: https://github.com/jmgjuezan/github-user-lookup/tree/master/apps/api/requests

## Build and quality checks

```bash
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
```

Build outputs are cached by Turborepo. Development tasks are persistent and uncached.

## API

### `GET /users/:username`

Example:

```bash
curl http://localhost:4000/users/octocat
```

Successful response:

```json
{
  "login": "octocat",
  "name": "The Octocat",
  "avatar": "https://avatars.githubusercontent.com/u/583231?v=4",
  "publicRepos": 8,
  "topRepos": [
    {
      "id": 1,
      "name": "Hello-World",
      "fullName": "octocat/Hello-World",
      "description": "My first repository on GitHub!",
      "htmlUrl": "https://github.com/octocat/Hello-World",
      "stars": 100,
      "language": "JavaScript",
      "fork": false
    }
  ]
}
```

The example values are illustrative; live values depend on GitHub's current data.

### Error responses

Errors use a consistent envelope:

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "GitHub user not found."
  }
}
```

- `400`: invalid username
- `404`: GitHub user does not exist
- `403` / `429`: GitHub rate limit or access restriction
- `500`: unexpected internal error
- `502`: GitHub upstream or network failure

The API fetches repository pages with `per_page=100` until the final page, then sorts the complete public repository set by `stargazers_count` and returns five. This prioritizes correctness for large accounts over minimizing GitHub API calls. Consider caching or background refresh for high-traffic deployments.

## Test requests

Import `apps/api/requests/github-user-lookup.postman_collection.json` into Postman. It contains:

1. `octocat` — small account
2. `sindresorhus` — large account
3. `this-user-definitely-does-not-exist-99999` — expected 404

Or run:

```bash
curl -i http://localhost:4000/users/octocat
curl -i http://localhost:4000/users/sindresorhus
curl -i http://localhost:4000/users/this-user-definitely-does-not-exist-99999
```

Run automated API tests:

```bash
pnpm --filter @repo/api test
```

## Package dependency direction

- `@repo/ui` is a leaf package and does not depend on apps.
- `@repo/types` contains framework-agnostic API contracts.
- `@repo/config` exports shared tooling configuration.
- Apps may depend on shared packages; shared packages never import from apps.

This keeps workspace imports explicit and prevents circular dependencies.
