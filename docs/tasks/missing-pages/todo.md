# Todo: Missing Pages

Source plan: `plan.md` in this folder. Tick items when verified, not when written.

## Phase 0: Verify before building

- [x] **S0.1** Confirm moderation status model.
  - Finding: migration `0011_drop_moderation_status.sql` dropped `moderation_status`. There is no pending or needs-review state in the schema anymore.
  - Live model: `handling_status` (`accepted`, `under_review`, `in_progress`, `completed`, `rejected`) and `published_at`. New aspirations get `published_at = now()` on creation (`aspiration/repository.ts:65`).
  - Published rule for topics: `published_at IS NOT NULL AND handling_status <> 'rejected'`.
  - "Menunggu Moderasi" and "Perlu Pemeriksaan" do not exist in the backend. Do not build them.
- [x] **S0.2** Confirm dev data (read-only queries against dev DB).
  - Aspirations: 55 total. 50 published, 5 unpublished.
  - Topics: 1 in `ai_topics`. 11 assignments.
  - Published, non-rejected, with a topic: 11. Rejected with a topic: 0.
  - Finding: `findUnprocessed` (`ai-topic/repository.ts:24`) excludes only `rejected`, not unpublished. The 5 unpublished rows (`accepted`, `published_at` null) will be assigned topics on the next worker run.
  - Fix before T1: add `isNotNull(aspirations.publishedAt)` to `findUnprocessed`. Add a test for it.
  - Sample size is too small (1 topic) to check top-10 or count behavior. T5 needs seeded data.

## Phase 1: Worker and schema

- [ ] **T0** Add `description` (text, nullable) and `keywords` (text[], nullable) to `aiTopics`.
  - Files: `apps/api/src/infra/database/schema.ts`, migration via `drizzle-kit generate`
  - Verify: migration applies on a dev DB.
- [ ] **T1** Extend Gemini prompt and parser in `ai-topic/service.ts` to return `keywords` (3 to 5) and `description`.
  - Verify: `service.test.ts` covers valid output, missing fields, and wrong types.
- [ ] **T1b** One-time backfill for topics missing keywords or description.
  - Verify: on dev, every `ai_topics` row has both fields after the run.

**Checkpoint 1:** Migration applies. Parser tests pass. Backfill complete on dev.

## Phase 2: API read side

- [ ] **T2** Period resolver: `date` to Monday-Sunday week or calendar month in WIB.
  - Verify: unit tests for Sunday 23:59, Monday 00:00, and last day of month.
- [ ] **T3** Top-N query for a period, counting by `aspirations.publishedAt`, published only.
  - Files: `ai-topic/repository.ts`, `service.ts`
- [ ] **T4** `GET /topics` and `GET /topics/:id`, both accepting `period` and `date`. Detail includes stats (aspiration count, total support) and related published aspirations.
  - Files: `ai-topic/model.ts`, `ai-topic/index.ts`, `apps/api/src/app.ts`
  - Verify: `curl` both endpoints on dev; 404 for an unknown id.
- [ ] **T5** E2E tests for T4.
  - Files: `ai-topic/topic.e2e.test.ts`
  - Verify: list and detail counts for the same topic and period match.

**Checkpoint 2:** API typecheck clean. API tests pass.

## Phase 3: Web (mahasiswa)

- [ ] **T6** Topic list at `/_app/topics`: Mingguan/Bulanan toggle, date picker, top 10 with keyword tags and aspiration counts.
  - Verify: browser check at desktop and 390px width against `popular-topics.png` for layout only.
- [ ] **T7** Topic detail at `/_app/topics/$topicId`: description, keyword tags, stats (Aspirasi Terkait, Total Dukungan), related aspirations.
  - Verify: browser check. "Aspirasi Terkait" matches the list count for the same topic and period.
- [ ] **T8** Replace `weeklyStats` in `features/home/mock-data.ts` with API data.
  - Verify: home renders real numbers; empty state renders when no topics exist.
- [ ] **T9** Add "Topik Populer" nav link if missing.
  - Verify: link visible and active on the topic route.

## Phase 4: Admin (pihak kampus)

- [ ] **T10** Edit topic description.
  - Files: `ai-topic/` (`PATCH /admin/topics/:id`), admin-web form in a feature folder
  - Verify: non-admin gets 403; edit persists; a later worker run does not overwrite it.
- [x] **T11** Analytics endpoints in `apps/api/src/modules/admin-analytics/`: overview, categories, statuses, topics.
  - Verify: e2e test passes (6 tests). Anonymous gets 401, non-admin gets 403.
- [x] **T12** `features/analytics` and route `/analytics` in `apps/admin-web`. Wired to the sidebar.
  - Verify: typecheck and build pass. Browser check pending (user).
- [x] **T13** Replace mock data in `apps/admin-web/src/features/dashboard/` with real data for overview counts, top topics, recent aspirations, and the manage link.
  - Verify: each value comes from the API (`/admin/analytics/overview`, `/admin/analytics/statuses`, `/admin/aspirations?sort=newest&pageSize=5`, `/admin/analytics/topics`). Typecheck and build pass. Mock file removed. Browser check pending (user).

**Checkpoint 3:** `bun run build`, `bun run typecheck`, `bun run check` pass. Core flows verified in browser.

## Removed from scope (do not build)

- Six-week chart
- Trend badges (+22%, +18%)
- "Minggu Sebelumnya" card
- "Rata-rata per Hari" stat
- "Tentang Analisis" card
- "Kata Kunci Utama" weighted card
- "Frekuensi Topik" stat

## Open (not blocking this plan)

- [ ] "Belum Ditanggapi" status (plan open question 1)
- [ ] Mobile layout (plan open question 2)
- [ ] "Data contoh" badge rule (plan open question 3)
- [ ] Out-of-spec design features (plan open question 4)
