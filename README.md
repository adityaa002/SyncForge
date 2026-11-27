# SyncForge — A SharnX Product

**Code together. Share everything. Stay in sync.**

SyncForge is a real-time developer collaboration workspace. This repository contains the first runnable foundation: Next.js application, Supabase authentication/database/storage integration, a Monaco + Yjs editor client, a separately hosted Hocuspocus collaboration service, a workspace dashboard, and text comparison.

> Important: this is the initial MVP foundation, not yet the complete production feature set. Invitations, guest/public access, robust multi-document persistence, full version snapshots, file tree reconciliation, resumable TUS uploads, and complete E2E coverage are planned next. Do not expose this to untrusted users until the security checklist is completed.

## Stack
- Next.js App Router + React + TypeScript
- Monaco Editor + Yjs + y-monaco
- Hocuspocus WebSocket collaboration server (separate process; deploy separately from Vercel)
- Supabase Auth, PostgreSQL, RLS and private Storage
- Tailwind CSS + Lucide

## 1. Prerequisites
- Node.js 22+ and npm
- A Supabase project
- A host for the realtime service (local Docker or an Ubuntu VPS)

## 2. Configure Supabase
1. Create a Supabase project.
2. Open SQL Editor and run all SQL migration files in order from `supabase/migrations/`. For an existing database, run only migrations you have not yet applied.
3. In Supabase Authentication URL Configuration, set the Site URL to your production host and allow the local and production /auth/confirm callback URLs.
4. The migration creates a private `workspace-files` bucket and RLS policies.
5. Copy the project URL and publishable key from Project Settings → API. The service-role key is only needed by the separately hosted realtime server; keep it server-side and never use a `NEXT_PUBLIC_` prefix.

## 3. Configure environment
```bash
cp .env.example .env.local
```
Fill in the Supabase values. For local development set `NEXT_PUBLIC_REALTIME_URL=ws://localhost:1234`.

## 4. Install and run web app
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Register an account, then create a workspace.

## 5. Run realtime service
The collaboration server must run as a persistent WebSocket process; do not deploy this process as a Vercel serverless function.
```bash
cd realtime
cp ../.env.example .env
# Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set
npm install
npm start
```
For production, set `NEXT_PUBLIC_REALTIME_URL` to `wss://your-realtime-host` and run the Hocuspocus process behind TLS/reverse proxy.

## 6. Vercel deployment
The repository includes a Vercel config for the Next.js web app. Import the repository into Vercel and set the root directory to the repository root. Vercel will install dependencies and run npm run build.

Set these environment variables in Vercel for Production and Preview deployments:
- NEXT_PUBLIC_SUPABASE_URL: your Supabase project URL.
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: the publishable key from Supabase Project Settings → API Keys.
- NEXT_PUBLIC_APP_URL: your production app URL (for example, https://your-app.vercel.app).
- NEXT_PUBLIC_REALTIME_URL: the secure WebSocket URL of your separately hosted realtime service (for example, wss://realtime.example.com).
- NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET: workspace-files (optional; this is the app default).

The realtime service is a persistent WebSocket server and must not be deployed as a Vercel Function. Configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on its host only. Never expose the service-role key with a NEXT_PUBLIC_ prefix.

In Supabase Authentication URL Configuration, set the Site URL to the production app URL and allow its /auth/confirm callback URL. Add a local URL and Vercel Preview pattern only if you use them.

For local development, NEXT_PUBLIC_SUPABASE_ANON_KEY remains supported as a fallback for older Supabase projects.

## 7. Docker
The Next config enables standalone output for Docker builds and disables it automatically on Vercel. The realtime service has its own Dockerfile. Configure `.env` before `docker compose up --build`. For a production deployment, use a reverse proxy (Caddy/Nginx), TLS, firewall rules, backups and monitoring.

## Current MVP behaviour
- Landing page and SharnX product identity
- Email/password signup and login via Supabase Auth
- Authenticated workspace creation and dashboard
- Private workspace access enforced by Supabase RLS
- Monaco editor and Yjs binding to Hocuspocus
- Presence count and connection state
- Text comparison view
- Private Storage upload path and workspace file metadata (25 MB UI limit)

## Known implementation boundaries
- Workspace editor currently starts with one collaborative text document (`main`); multi-file collaborative document switching is not complete.
- The file explorer upload path stores binary objects and metadata, but download UI, resumable uploads and complete shared file listing are not complete.
- Hocuspocus authenticates the user, checks owner/member access and workspace expiry, and persists the primary Yjs document as a debounced base64 snapshot in `workspace_documents`. Realtime connections now mark viewers read-only; verify this with multi-session role tests before production.
- Yjs state is stored as debounced base64 snapshots. Add restart/recovery tests and multi-instance coordination before scaling beyond one realtime process.
- The compare view currently compares line positions, not a full LCS/Monaco Diff algorithm.
- No production deployment has been performed from this repository.

## Security checklist before public launch
- Test viewer read-only enforcement with multi-session role tests.
- Add public link and invitation token flows with hashed tokens and revocation.
- Add password-protected room verification and expiry enforcement.
- Add backup/restore and test snapshot recovery after realtime restarts.
- Add signed download URL route and strict upload validation.
- Add rate limiting, abuse controls, quotas and audit events.
- Add Playwright multi-session concurrency tests and restore tests.
- Review all RLS and Storage policies with a separate non-owner account.

## Repository layout
```text
src/app                 Next.js pages and route handlers
src/components          UI and workspace editor
src/lib/supabase        Supabase browser/server clients
realtime                Hocuspocus WebSocket service
supabase/migrations     PostgreSQL schema, RLS and Storage policies
```
