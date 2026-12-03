# Todo: User Dashboard

Source plan: `plan.md` in this folder. Tick items when verified, not when written.

## Phase 1: API field

- [x] **T1** Add `publishedAt` to `/aspirations/mine` and the create response.
  - Files: `apps/api/src/modules/aspiration/model.ts`,
    `apps/api/src/modules/aspiration/service.ts`,
    `apps/web/src/features/aspiration/types.ts`
  - Verified: `bun run --filter api typecheck`; `bun test` (83 pass);
    `GET /aspirations/mine` returned `publishedAt` as ISO string or `null`.

**Checkpoint 1:** API typecheck and tests pass.

## Phase 2: Dashboard feature

- [x] **T2** Types and public API.
  - Files: `apps/web/src/features/dashboard/types.ts`,
    `apps/web/src/features/dashboard/index.ts`
- [x] **T3** Page header and stat cards.
  - Files: `.../components/dashboard-page.tsx`, `.../components/stat-card.tsx`
- [x] **T4** Latest aspirations card.
  - Files: `.../components/my-aspirations-card.tsx`
- [x] **T5** Status donut card.
  - Files: `.../components/status-card.tsx`
- [x] **T6** Weekly topics card.
  - Files: `.../components/topics-card.tsx`
- [x] **T7** Assemble the responsive page.
  - Files: `.../components/dashboard-page.tsx`

**Checkpoint 2:** `bun run typecheck`, `bun run build`, `bun run check` pass.

## Phase 3: Wire the route

- [x] **T8** Update `apps/web/src/routes/index.tsx`.
  - Loader: `getMe()`, then `getMyAspirations()` + `getTopTopics("week")` in
    parallel for a logged-in user.
  - Render: `AppLayout` + `DashboardPage` for a user; `HomePage` for a guest.

**Checkpoint 3: Complete**

- [x] `bun run typecheck`, `bun run build`, `bun run check` pass.
- [x] Logged-in `/` verified (SSR HTML: greeting, 5/1/1/1 counts, all five
      donut buckets, topic list, rejection reason).
- [x] Guest `/` verified (landing page, no dashboard markup).
- [x] Empty state verified with a fresh user (zero counts, both empty cards).
- [ ] Rejected and zero-topic states verified in a browser at 1440 and 390.
      Browser tooling was disconnected; layout only checked via class names.
- [x] `src/routeTree.gen.ts` and `dist/` not edited by hand.
- [x] `docs/tasks/missing-pages/` untouched.

## Out of scope (do not build)

- Semester selector chip
- Fake stat deltas ("+2 bulan ini", "Rata-rata 6 hari")
- "Tanggapan Terbaru" card
- Chart library or a new chart component
- Backend aggregation endpoint
- Profile page
