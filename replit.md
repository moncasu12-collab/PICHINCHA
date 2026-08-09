# NexoFinance

A professional Ecuadorian fintech web platform where users apply for personal/business credit through a multi-step evaluation flow, and administrators manage all submitted applications.

## Run & Operate

- `pnpm --filter @workspace/creditapp run dev` — run the frontend (port auto-assigned)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `SESSION_SECRET` — session cookie secret
- Optional env: `ADMIN_USERNAME` / `ADMIN_PASSWORD` — override default admin credentials

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, wouter (routing), framer-motion, react-hook-form + zod
- API: Express 5 + express-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/applications.ts` — applications table schema
- `artifacts/api-server/src/routes/applications.ts` — CRUD + stats routes
- `artifacts/api-server/src/routes/admin.ts` — session-based admin auth
- `artifacts/creditapp/src/` — React frontend

## Product

**Public user flow:**
1. `/` — Credit intake form (name, cedula, phone, email, job type, amount, term, monthly income)
2. `/evaluando` — Animated evaluation screen with progress bar (auto-advances after 4s)
3. `/resultado` — Result screen with two selectable options (credit limit increase or disbursable credit)
4. `/credito` — Credit card details form → submission → confirmation
5. `/debito` — Debit card validation form → submission → confirmation
6. `/confirmacion` — Thank-you screen

**Admin panel:**
- `/admin/login` — Admin authentication
- `/admin` — Dashboard with stats, searchable table, delete w/ confirmation, Excel export

## Admin credentials

- Default username: `admin`
- Default password: `Admin1234!`
- Override via `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change: run codegen, then `typecheck:libs`, before touching backend
- esbuild cannot bundle `.d.ts` files — don't import them as side effects; TypeScript picks them up via `tsconfig.include`
- Express 5: `req.params.id` is `string | string[]` — always `Array.isArray` check before `parseInt`
- Session type augmentation lives in `artifacts/api-server/src/types/session.d.ts`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
