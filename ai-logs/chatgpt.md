Act as a senior full-stack architect. Set up a new monorepo using pnpm workspaces and Turborepo (v2) with TypeScript, and implement a full-stack GitHub User Lookup application.

### Workspace Structure
- apps/web: Next.js (App Router) or React + Vite with Tailwind CSS
- apps/api: Node.js + Express.js REST API service (TypeScript)
- packages/ui: Shared UI components and styles
- packages/types: Shared TypeScript interfaces for API request/response payloads
- packages/config: Shared tsconfig, ESLint, and Prettier configurations

### Monorepo Setup Requirements
1. Create the directory tree and initialize root package.json ("private": true), pnpm-workspace.yaml, and turbo.json with proper task pipelines (build, dev, lint, test) and caching.
2. Configure a base tsconfig in packages/config that all apps and packages extend.
3. Wire up internal package imports cleanly (@repo/ui, @repo/types, @repo/config) without circular dependencies.
4. Ensure pnpm dev runs both apps/web and apps/api concurrently via Turborepo.

### Application Feature Requirements

#### 1. Backend API (apps/api) — GitHub User Lookup API
- **Tech Stack**: Node.js with Express.js and TypeScript.
- **Endpoint**: GET /users/:username
  - Fetches user details and repositories from the GitHub REST API (https://docs.github.com/en/rest, targeting API version 2026-03-10 or latest).
  - Returns a clean JSON response containing:
    - User's name (fallback to login if null)
    - avatar (avatar_url)
    - Number of publicRepos (public_repos)
    - topRepos: Top 5 repositories sorted by stargazers_count descending (handle pagination or per_page=100 so large accounts like sindresorhus return accurate top-starred repos).
- **Error Handling & Security**:
  - Gracefully handle and return clear HTTP status codes/messages for user not found (404), GitHub rate limits (403/429), and upstream/network errors (500/502).
  - Store the optional GITHUB_TOKEN in .env (with a .env.example template) and never hardcode credentials.
  - Enable CORS so apps/web can communicate with apps/api.
- **Testing**: Include a Postman collection JSON (or curl commands) in apps/api to test:
  1. octocat (small account)
  2. sindresorhus (large account)
  3. A non-existent username (e.g., this-user-definitely-does-not-exist-99999)

#### 2. Frontend (apps/web) — GitHub Profile Search Page
- **Tech Stack**: React (Next.js App Router or Vite) with TypeScript and Tailwind CSS, consuming shared types from @repo/types and UI primitives from @repo/ui.
- **Features**:
  - A clean search form/input for entering a GitHub username with loading state during fetch.
  - Display the user's avatar, name, public repository count, and a list/grid of their top 5 repositories (showing repo name, description, star count, and link to GitHub).
  - Display clear, user-friendly error alerts when something goes wrong (e.g., user not found, rate limit exceeded, or API unreachable).

### Output Instructions
1. Output the full folder structure first.
2. Provide all configuration files, shared packages, backend code, frontend code, .env.example, and a root README.md with setup, environment, dev, and test instructions.
3. Provide the exact terminal commands to install dependencies and start the monorepo.


GitHub User Lookup — Full-Stack Monorepo
I'll structure this as a production-oriented TypeScript monorepo using pnpm workspaces + Turborepo v2, with a React frontend, Express API, and shared packages.

I'll use Next.js App Router for the frontend and Tailwind CSS for styling.

The implementation will include:

Shared TypeScript types and reusable UI components.

Express API with GitHub REST API integration.

Accurate top-five repository ranking, including pagination across large accounts.

GitHub rate-limit and upstream error handling.

Environment-based GitHub authentication.

Frontend loading, success, and error states.

Build, lint, development, and test scripts.

API tests and example requests.

1. Folder structure
github-user-lookup/
│
├── apps/
│   ├── web/
│   │   ├── app/
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── lib/
│   │   │   └── api.ts
│   │   ├── next.config.ts
│   │   ├── postcss.config.mjs
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── api/
│       ├── src/
│       │   ├── config/
│       │   │   └── env.ts
│       │   ├── routes/
│       │   │   └── users.ts
│       │   ├── services/
│       │   │   └── github.ts
│       │   ├── app.ts
│       │   └── server.ts
│       ├── tests/
│       │   └── users.test.ts
│       ├── requests/
│       │   └── github-user-lookup.postman_collection.json
│       ├── .env.example
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   ├── ui/
│   │   ├── src/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── types/
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── config/
│       ├── eslint/
│       │   └── base.mjs
│       ├── prettier/
│       │   └── index.json
│       ├── tsconfig/
│       │   ├── base.json
│       │   └── nextjs.json
│       └── package.json
│
├── .gitignore
├── .prettierrc.json
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.json
└── README.md
2. Architecture
apps/web — Next.js

Search form · Profile · Repository cards

HTTP / JSON · CORS

apps/api — Express + TypeScript

GET /users/:username · Validation · Error handling

GitHub REST API

User profile · Paginated repositories · Star ranking

Shared workspace packages

@repo/ui

Components
@repo/types

Contracts
@repo/config

Tooling
GitHub API version: 2026-03-10, which GitHub documents as a supported REST API version. 

GitHub Changelog
+1

The repository-ranking implementation will retrieve all repository pages before selecting the top five. This avoids incorrectly ranking an account based only on its first 100 repositories.

3. Complete source code
github-user-lookup-monorepo.zip

Complete project · 44 files · ZIP archive
Created
Download the complete monorepo⁠

The archive contains the configuration, shared packages, backend, frontend, Postman collection, API tests, environment template, and README.

4. Installation and startup
Step 1 — Extract and enter the project

unzip github-user-lookup-monorepo.zip
cd github-user-lookup

Step 2 — Install pnpm and dependencies

corepack enable
corepack prepare pnpm@9.15.5 --activate
pnpm install

Step 3 — Configure environment

Linux/macOS:

cp apps/api/.env.example apps/api/.env

Windows PowerShell:

Copy-Item apps/api/.env.example apps/api/.env

Edit apps/api/.env:

PORT=4000
WEB_ORIGIN=http://localhost:3000
GITHUB_TOKEN=your_github_token
GITHUB_API_VERSION=2026-03-10
The GitHub token is optional but recommended to increase API rate limits.

Step 4 — Start everything

pnpm dev

Development services
Frontend

Port 3000
http://localhost:3000

Backend API

Port 4000
http://localhost:4000

Health check

http://localhost:4000/health

5. Test the application
Test the API using these commands:

# Small account
curl http://localhost:4000/users/octocat

# Large account
curl http://localhost:4000/users/sindresorhus

# Non-existent account
curl http://localhost:4000/users/this-user-definitely-does-not-exist-99999

Or import the Postman collection:

apps/api/requests/github-user-lookup.postman_collection.json

6. Build and quality commands
Command

Purpose

pnpm build

Build all workspace packages and apps

pnpm dev

Run frontend and backend concurrently

pnpm lint

Run ESLint

pnpm test

Run automated tests

pnpm typecheck

Check TypeScript

pnpm format

Format project files

7. Important architectural decisions
A few implementation decisions worth highlighting:

Accurate repository ranking: The API retrieves all repository pages before sorting and selecting the five highest-starred repositories. This avoids relying exclusively on the first 100 results.

Shared contracts: Both frontend and backend consume @repo/types, preventing duplicated API interfaces.

No circular dependencies: Shared packages never import from applications.

Credential security: GitHub credentials stay exclusively in the backend.

Turborepo caching: Build outputs are cached, while development servers remain persistent and uncached.

Error normalization: The frontend receives consistent error responses from the API.

One production consideration: Fetching every repository page is accurate but can consume GitHub API quota for very large accounts. For a production deployment with multiple users, I recommend adding Redis caching, request throttling, and background refresh.

The project files and ZIP archive have been created and the archive contents verified. Dependency installation, compilation, and automated tests have not yet been executed in this environment.