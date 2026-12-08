# crexi: commercial real estate marketplace MVP (experiment)

Practice project for the Crexi Senior Full Stack interview (peer coding
challenge, 2026-12-08). Goal: get fluent in their exact stack by building a
small commercial real estate (CRE) listings marketplace inspired by Crexi's main
app. Private experiment: use our own name, copy and placeholder images, never
Crexi's logo, branding or scraped listing data.

## Stack (mirrors the interview starter template)

- **Runtime**: Node >= 24.15 (Angular 22 CLI refuses older; `.nvmrc` = 24),
  pnpm 10 workspaces (`apps/*`).
- **Web**: Angular 22 zoneless, standalone components, signals, `httpResource`,
  reactive forms, new control flow. Tailwind v4 via `@tailwindcss/postcss`.
- **API**: NestJS 12 (ESM: relative imports end in `.js`), class-validator DTOs,
  global `ValidationPipe` (whitelist + transform), global prefix `/api`.
- **DB**: Drizzle ORM 0.45 + node-postgres on local Postgres 16, database
  `crexi_dev` (`apps/api/.env`, `DATABASE_URL`). Injected via the `DRIZZLE`
  token from `src/db/database.module.ts`.
- **Auth**: email + password login (bcryptjs) issuing a 1-day HS256 JWT
  (`@nestjs/jwt`, `JWT_SECRET` in `apps/api/.env`). `JwtAuthGuard` protects
  `/me` and `/favorites`; listings stay public. Demo login:
  `demo@example.com` / `demo1234`.

## Commands (run at the root)

- `pnpm start`: api (3000, `nest start --watch`) and web (4200, `ng serve`
  with `proxy.conf.json` sending `/api` to 3000) together.
- `pnpm db:generate` after editing `apps/api/src/db/schema.ts`, then
  `pnpm db:migrate`. `pnpm db:seed` truncates and reseeds (deterministic).
- `pnpm build`, `pnpm test`, `pnpm db:studio`.
- `pnpm e2e` runs the Playwright suite in `apps/e2e` (Chromium; reuses running
  servers or starts `pnpm start`). `pnpm e2e:ui` opens the UI runner. Tests
  clean up the favorites and listings they create.

## Layout

```
apps/api/src/db          schema.ts, database.module.ts, seed.ts (migrations in apps/api/drizzle)
apps/api/src/listings    GET /listings (filters, sort, pagination), GET/POST/PATCH/DELETE /listings/:id
apps/api/src/auth        POST /auth/login, JwtAuthGuard, @CurrentUserId()
apps/api/src/users       GET/PATCH /me (profile: name, phone, company), toPublicUser mapper
apps/api/src/favorites   GET /favorites, GET /favorites/ids, PUT/DELETE /favorites/:listingId (per signed-in user)
apps/web/src/app/core     models, ListingsApi, ProfileApi, FavoritesStore (optimistic, loads only while signed in),
                          AuthStore (token + user in localStorage), authInterceptor (Bearer, 401 -> /login), authGuard
apps/web/src/app/shared   listing card, favorite button, format pipes
apps/web/src/app/features search, detail, form (create/edit), favorites, login, profile pages
```

## MVP scope

App name in the UI is **Plotline**. All five items below are built.

1. **Listings search**: list of properties with filters (property type,
   sale/lease, state/city, price range, size), sort, pagination.
2. **Listing detail**: photos, price, cap rate, NOI, building size, lot size,
   year built, description, broker card.
3. **Create/edit listing**: broker form with validation.
4. **Favorites**: save listings, per signed-in user.
5. **Seed data**: ~50 realistic fake listings across property types
   (retail, office, industrial, multifamily, land, hospitality).

Out of scope for now: sign-up, refresh tokens, payments, auctions, maps, Crexi Intelligence-style
analytics. Add later only if the core is done.

## Conventions

- Follow the global code rules (small functions, early returns, constants first,
  no dead code, English identifiers).
- Shared API types live in the api DTOs; the web app mirrors them in
  `apps/web/src/app/core/models`.
- Keep each feature as an Angular feature folder and a Nest module with the same
  name (`listings`, `favorites`). Auth is the exception: the Nest `auth` and
  `users` modules (login, `/me`) back the web `login` and `profile` features,
  named for the page rather than the resource.
- Reads in Angular use `httpResource`; writes go through `ListingsApi` /
  `FavoritesStore` / `ProfileApi` / `AuthStore`. Route params bind to component
  inputs (`withComponentInputBinding`). `/saved` and `/profile` sit behind
  `authGuard`.
- `apps/api/AGENTS.md` and `.claude/skills` came from the Nest 12 scaffold
  (official Nest skills); the NestJS Observe telemetry was removed on purpose.
