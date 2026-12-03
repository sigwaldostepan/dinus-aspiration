# Implementation Plan: User Dashboard

## Overview

Build the student dashboard at `/` for logged-in users. Guests keep the current
public landing page. The dashboard uses the existing authenticated app shell
(sidebar + topbar), not the horizontal header shown in the screenshot.

Content follows the spec (`docs/03-fitur-sistem.md` §1.2) and the screenshot's
layout:

- Greeting and a primary "Sampaikan Aspirasi" action
- Four overview cards: total, published, in progress, completed
- The user's latest aspirations with status and rejection reason
- A status donut for the user's aspirations
- Weekly popular topics

Data comes from existing endpoints. One additive field (`publishedAt`) is added
to `/aspirations/mine` so the moderation state is accurate.

## Decisions from the user

- **Route:** `/` renders the dashboard when logged in; guests see the landing
  page. No new route.
- **Main card:** the user's latest aspirations, matching the screenshot.
- **Tanggapan Terbaru:** dropped. No endpoint, not in the spec.
- **Semester chip:** skipped. There is no semester data in the backend.
- **Shell:** keep the app sidebar/topbar. Do not copy the screenshot header.

## Source references

- Spec: `docs/03-fitur-sistem.md` §1.2
- Design: `docs/design/screenshots/user/user-dashboard.png` and the
  `Student Dashboard` page in `docs/design/dinus-aspiration-ui.pen`
- Tokens: `docs/design/design-system.md`
- Patterns: `features/aspiration/components/my-aspirations-list.tsx`,
  `features/topics/components/topic-list-page.tsx`,
  `apps/admin-web/src/features/dashboard/`

## Architecture decisions

- **No new route file.** `apps/web/src/routes/index.tsx` branches on `getMe()`:
  logged-in -> `AppLayout` + `DashboardPage`; guest -> `HomePage`.
- **New feature** `apps/web/src/features/dashboard/` with `types.ts`,
  `components/`, and `index.ts`. It defines its own prop types and does not
  import another feature.
- **Route loader** calls `getMyAspirations()` and `getTopTopics("week")` in
  parallel when a user exists, and passes plain data to `DashboardPage`.
- **`publishedAt` on `/aspirations/mine`.** Additive field, no migration. It
  makes the "Dipublikasikan" stat and the moderation badge accurate for older
  rows whose `published_at` is null.
- **Donut:** CSS `conic-gradient`, no chart dependency.
- **Status buckets** (mutually exclusive):
  - Menunggu Moderasi: `publishedAt` null and status not `rejected`
  - Dipublikasikan: `accepted` or `under_review`
  - Sedang Diproses: `in_progress`
  - Selesai: `completed`
  - Ditolak: `rejected`
- **Stat cards:** Total, Dipublikasikan, Sedang Diproses, Selesai. Hints are
  honest labels, not fake deltas.
- **Layout:** `max-w-6xl` page container (consistent with other web pages),
  `lg:grid-cols-[minmax(0,1fr)_376px]` columns, stacked on mobile.

## Task list

### Phase 1: API field

- [ ] **T1** Add `publishedAt` to the mine list and create response.
  - Files: `apps/api/src/modules/aspiration/model.ts`,
    `apps/api/src/modules/aspiration/service.ts`,
    `apps/web/src/features/aspiration/types.ts`
  - Acceptance: `/aspirations/mine` and `POST /aspirations` return
    `publishedAt` as an ISO string or `null`; existing callers typecheck.
  - Verify: `bun run --filter api typecheck`; `bun test` in `apps/api`; curl
    `/aspirations/mine` with a session.
  - Scope: S

### Phase 2: Dashboard feature

- [ ] **T2** Types and public API.
  - Files: `apps/web/src/features/dashboard/types.ts`,
    `apps/web/src/features/dashboard/index.ts`
  - Acceptance: `DashboardData` carries `mine` and `topics`;
    `DashboardAspiration` includes `publishedAt`; no imports from other
    features.
  - Scope: XS

- [ ] **T3** Page header and stat cards.
  - Files: `.../components/dashboard-page.tsx`, `.../components/stat-card.tsx`
  - Acceptance: greeting uses the first name; "Sampaikan Aspirasi" links to
    `/aspirations/new`; four cards show the correct counts and token-based
    icon tints.
  - Scope: S

- [ ] **T4** Latest aspirations card.
  - Files: `.../components/my-aspirations-card.tsx`
  - Acceptance: shows the latest four; category, moderation, and handling
    badges; date, supports, comments; rejection reason; row links to the
    detail page except rejected rows; empty state with a create action.
  - Scope: M

- [ ] **T5** Status donut card.
  - Files: `.../components/status-card.tsx`
  - Acceptance: five mutually exclusive buckets; counts match the stat cards
    where they overlap; zero state; legend labels carry the meaning (not color
    alone); total in the center.
  - Scope: S

- [ ] **T6** Weekly topics card.
  - Files: `.../components/topics-card.tsx`
  - Acceptance: top three topics with rank and count; "Lihat Top 10 Topik"
    links to `/topics`; empty state when there are no topics.
  - Scope: S

- [ ] **T7** Assemble the responsive page.
  - Files: `.../components/dashboard-page.tsx`
  - Acceptance: desktop two-column layout with a 376px right rail; stacks below
    `lg`; no horizontal overflow at 390px.
  - Scope: S

**Checkpoint 2:** `bun run typecheck`, `bun run build`, and `bun run check`
pass. Browser check at 1440 and 390.

### Phase 3: Wire the route

- [ ] **T8** Update `apps/web/src/routes/index.tsx`.
  - Loader: `getMe()`, then `getMyAspirations()` and `getTopTopics("week")` in
    parallel when a user exists.
  - Render: `AppLayout` + `DashboardPage` for a user; `HomePage` for a guest.
  - Acceptance: logged-in `/` is the dashboard; guest `/` is the landing page;
    "Beranda" is active in the sidebar; logout still works.
  - Verify: browser check both states; `bun run typecheck`, `bun run build`,
    `bun run check`.
  - Scope: S

**Checkpoint 3: Complete**

- [ ] All acceptance criteria met.
- [ ] Logged-in and guest `/` both verified.
- [ ] Empty, rejected, and zero-topic states verified.
- [ ] `routeTree.gen.ts` and `dist/` untouched.
- [ ] `docs/tasks/missing-pages/` untouched.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Adding `publishedAt` changes the response shape | Low | Additive field; typecheck every caller |
| `/` changes for logged-in users | Med | Keep the guest landing branch unchanged; verify both states |
| Old rows with `publishedAt` null | Low | Show "Menunggu Moderasi"; that is the accurate state |
| Donut contrast | Low | Use design tokens; the legend carries the labels |
| No data for a new user | Low | Empty states for the list, donut, and topics |

## Open questions

None blocking. The semester chip and response card are out of scope.

## Out of scope

- Semester selector
- Fake deltas such as "+2 bulan ini" or "Rata-rata 6 hari"
- "Tanggapan Terbaru"
- Chart library
- A backend aggregation endpoint
- Profile page
