# TODO: Admin Dashboard

Source plan: `plan.md` in this folder. Tick when verified, not when written.

## Phase 1: API activity endpoint

- [x] **T1** `GET /admin/analytics/activity?limit=5`.
  - Files: `apps/api/src/modules/admin-analytics/{model,repository,service,index}.ts`
  - Verify: e2e request returns newest-first status changes (test below).
- [x] **T2** E2E coverage.
  - Files: `apps/api/src/modules/admin-analytics/analytics.e2e.test.ts`
  - Verify: 9 tests pass; includes 401 anonymous, shape and order for admin.

**Checkpoint 1:** API typecheck clean, analytics test file passes. Done.

## Phase 2: Dashboard data

- [x] **T3** `DashboardActivity` type, `activity` in `DashboardData`,
  `getDashboardActivity()`.
  - Files: `apps/admin-web/src/features/dashboard/{types,api,index}.ts`
- [x] **T4** `/` search param `month`, WIB range, activity in loader.
  - Files: `apps/admin-web/src/routes/_authenticated/index.tsx`
  - Verify: `?month=2025-02` sends `from=2025-02-01T00:00:00+07:00` and
    `to=2025-03-01T00:00:00+07:00`; switching months reloads stats.

## Phase 3: UI

- [x] **T5** Desktop dashboard matching the screenshot.
  - Files: `features/dashboard/components/{dashboard-page,stat-card,status-pill}.tsx`
  - 6 stat cards; recent list; progress bar; navy review queue; top topics
    with "Bulanan"; activity feed with relative time.
- [x] **T6** Compact mobile dashboard.
  - Files: `features/dashboard/components/mobile-dashboard.tsx`

**Checkpoint 2:** `bun run typecheck`, `bun run build`, `bun run check` pass.
- [ ] Browser check at 1440px and 390px; month select, refresh, and links work.
