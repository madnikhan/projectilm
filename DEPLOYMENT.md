# PROJECT ILM — Production deployment

## Stack

| Layer | Production target |
|-------|-------------------|
| App | Vercel (Next.js 16) |
| Database | Supabase Postgres (or any managed Postgres) |
| Auth | Auth.js Credentials + JWT (Prisma users) |
| Attachments | Local `.data/uploads` in Phase 4; migrate to Supabase Storage before multi-instance scale |
| PWA | Serwist service worker + web manifest |

## Required environment variables

Copy from `.env.example` and set in Vercel / host secrets:

| Variable | Notes |
|----------|-------|
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_URL` | Public origin, e.g. `https://ilm.example.com` |
| `DATABASE_URL` | Pooled Postgres URL |
| `DIRECT_URL` | Optional direct URL for migrations |
| `DEMO_USER_*` | Optional; disable or rotate in production |

Never commit `.env`, `.env.local`, or service-role keys. `.gitignore` already excludes them.

## Database migrate & seed

```bash
# Local / CI against production DB (with DIRECT_URL if needed)
npm run db:deploy
npm run db:seed   # demo user + department shells + achievements — skip on prod if undesired
```

## Build & start

```bash
npm run build   # next build && serwist build
npm run start
```

On Vercel, set the build command to `npm run build` and output/install defaults. Ensure `public/sw.js` is produced during build (Serwist step).

## Post-deploy checklist

1. Sign in with a real account (or rotated demo credentials)
2. Confirm `/manifest.webmanifest` and `/sw.js` return 200 over HTTPS
3. Install from mobile browser (Add to Home Screen / install prompt)
4. Settings → Download backup JSON and verify it opens
5. Confirm security headers via browser Network inspector (`X-Frame-Options`, CSP)
6. Confirm no secrets in client bundles or repo

## Attachment storage note

Current uploads write under `.data/uploads` (gitignored). Ephemeral/serverless hosts lose local disk. Before multi-instance production:

1. Configure Supabase Storage env vars
2. Swap `lib/storage/local.ts` for a Supabase implementation keeping the same `Attachment` metadata shape (ADR-018)

## Rollback

Redeploy previous Vercel deployment; database migrations are forward-only — keep backups of Postgres before schema changes.
