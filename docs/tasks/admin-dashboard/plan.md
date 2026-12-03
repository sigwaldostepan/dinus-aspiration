# Plan: Admin Dashboard

## Overview

Bring the campus dashboard (`apps/admin-web`, `/`) up to the design in
`docs/design/screenshots/admin/admin-dashboard.png`. The page already renders
overview counts, recent aspirations and top topics from real data, but it is
missing the review queue, the handling progress panel, the activity feed and
the month filter shown in the design.

Data comes from the existing admin analytics and aspiration endpoints plus one
small additive endpoint for the activity feed. No schema change.

## Decisions from the user

- **Match the design**, including the review queue and activity feed. That
  needs one additive API endpoint (`GET /admin/analytics/activity`).
- **Month filter** for the dashboard stats, using the existing `from`/`to`
  analytics params.

## Source references

- Design: `docs/design/screenshots/admin/admin-dashboard.png`,
  `docs/design/dinus-aspiration-ui.pen`, `docs/design/design-system.md`
- Spec: `docs/03-fitur-sistem.md` 2.1 Campus Dashboard
- Existing code: `apps/admin-web/src/features/dashboard/`,
  `apps/api/src/modules/admin-analytics/`,
  `apps/admin-web/src/features/analytics/` (range + date patterns)

## Architecture decisions

- **Review queue = `under_review`.** There is no pending-moderation status
  (dropped in migration `0011`). "Menunggu Peninjauan" / "Antrean Peninjauan"
  both read `under_review`; label them accordingly, not "Menunggu Moderasi".
- **Activity feed** reads `aspiration_status_history` joined to the aspiration
  and actor. Additive `GET /admin/analytics/activity?limit=`; no schema change.
  Limit defaults to 5, max 20.
- **Month filter** lives in the URL as `?month=YYYY-MM` (defaults to the
  current WIB month). The loader converts it to an inclusive `from` and
  exclusive `to` (`+07:00`) for overview, statuses and topics. Recent
  aspirations and the activity feed stay latest-first/all-time.
- **No weekly/monthly toggle** in Top 10 Topics. The page already filters by
  month, so the badge reads "Bulanan". A toggle would need a second fetch
  path for no extra information.
- **Progress bar** is derived from the status distribution:
  `in_progress`, `completed`, `accepted` (Belum Ditanggapi) and `under_review`.
- **Layout** stays in `features/dashboard`. Routes stay thin.
- Mobile keeps a compact version (stats + recent). The design is desktop only.

## Task list

### Phase 1: API activity endpoint

- [ ] T1: `activities`: repository query (status history + aspiration title +
  actor), service mapper, model schema, route `GET /admin/analytics/activity`.
- [ ] T2: E2E test in `admin-analytics/analytics.e2e.test.ts` for auth, shape
  and newest-first order.

**Checkpoint 1:** `bun run --filter api typecheck`; API test file passes.

### Phase 2: Dashboard data

- [ ] T3: Add `DashboardActivity`, `activity` to `DashboardData`, and
  `getActivity(limit)` in `features/dashboard`.
- [ ] T4: `/` route: `validateSearch` for `month`, `loaderDeps`, WIB month
  range, fetch activity, pass `month` through.

### Phase 3: UI

- [ ] T5: Desktop dashboard: header (month picker, refresh, Kelola Aspirasi),
  6 stat cards, recent list, handling progress panel, review queue card, top
  topics, activity feed. Matches the screenshot's two-column layout.
- [ ] T6: Mobile dashboard: updated stat set and recent list; no queue/activity
  to keep it short.

### Checkpoint 2

- [ ] `bun run typecheck`, `bun run build`, `bun run check` pass.
- [ ] Browser check at 1440px and below `lg`; month switch, refresh and every
  link work.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| "Menunggu Moderasi" in the screenshot has no backend state | Med | Use `under_review` and label it "Menunggu Peninjauan" |
| Empty status history on a fresh DB | Low | Activity card renders an empty state |
| Month boundaries in WIB | Med | Build the range from `YYYY-MM` with `+07:00`, exclusive end |
| Link from queue lands on unfiltered list | Low | Aspirations page keeps its own filter; user picks "Dalam Peninjauan" |

## Out of scope

- Global topbar search and notification bell (no behaviour behind them)
- Weekly/monthly toggle in Top 10 Topics
- Filtering the recent aspirations list by month
- Preselecting the handling filter from a URL on the aspirations page

## Verification

- Each task has a check in `todo.md`.
- Typecheck, build and Biome pass.
- Screenshot compare for layout only; data values come from the API.
