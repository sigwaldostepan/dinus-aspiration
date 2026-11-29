# Dinus Aspiration Design System

Design tokens and UI rules for the Dinus Aspiration web and admin apps.

- **Source of truth:** `docs/design/dinus-aspiration-ui.pen` (the `variables` block at the end of the file) and the 1440px screenshots in `docs/design/screenshots/`.
- **Implementation:** `packages/ui/src/styles/globals.css`. Every token below is available as a CSS variable and a Tailwind utility.
- **Scope:** light theme. The `.dark` block still holds the neutral shadcn defaults and is not part of the design source.

Never write raw hex values in feature code. Use the token utilities.

## 1. Principles

1. **Official, not playful.** Navy carries authority: header, sidebar, hero, headings. Teal is reserved for action.
2. **Transparent by default.** Every aspiration shows both its moderation status and its handling status, side by side.
3. **Calm density.** White cards on a cool grey canvas, 1px `#E4EAF3` lines, no heavy shadows. Data is dense, chrome is quiet.
4. **One accent per view.** Teal marks the single next action. Everything else is navy, ink, or a status tint.

## 2. Color

### Brand

| Name | Hex | CSS variable | Tailwind | Use |
| --- | --- | --- | --- | --- |
| Brand navy | `#173F73` | `--brand` | `bg-brand`, `text-brand` | Sidebar, hero, logo, emphasis headings |
| Brand deep | `#0E2A4E` | `--brand-deep` | `bg-brand-deep` | Gradient stop, footer, pressed states |
| Brand soft | `#EAF1FA` | `--brand-soft` | `bg-brand-soft` | Secondary buttons, selected nav, category chips |

### Action

| Name | Hex | CSS variable | Tailwind | Use |
| --- | --- | --- | --- | --- |
| Teal | `#16A6A1` | `--action` | `bg-action`, `text-action` | Icons, dots, bars, chart fills, decoration |
| Teal strong | `#0C6E6A` | `--action-strong` | `bg-action-strong` | Primary buttons, links, teal text |
| Teal soft | `#E6F6F5` | `--action-soft` | `bg-action-soft` | ML badge, soft teal chips |

`--primary` is aliased to `--action-strong`, so `<Button>` is accessible by default. The vivid `#16A6A1` is decoration only: white text on it measures 3.00:1.

### Surfaces

| Name | Hex | CSS variable | Tailwind | Use |
| --- | --- | --- | --- | --- |
| Canvas | `#F4F7FB` | `--background` | `bg-background` | App background |
| Surface | `#FFFFFF` | `--card` | `bg-card` | Cards, popovers, inputs |
| Muted | `#EEF3F9` | `--muted` | `bg-muted` | Progress tracks, hover rows, table headers |
| Line | `#E4EAF3` | `--border` | `border-border` | 1px dividers and card strokes |

### Text

| Name | Hex | CSS variable | Tailwind | Use |
| --- | --- | --- | --- | --- |
| Ink | `#10233A` | `--foreground` | `text-foreground` | Headings, values, primary text |
| Ink 2 | `#55677D` | `--subtle-foreground` | `text-subtle-foreground` | Descriptions, secondary text |
| Ink 3 | `#8496AA` | `--muted-foreground` | `text-muted-foreground` | Labels, captions, timestamps, metadata |

Ink 3 on the canvas is 2.82:1. It is metadata only: never use it for a sentence the user must read.

### Status

Each status has three tokens: `base` for dots, icons and bars, `strong` for text, `soft` for the chip fill. Use `strong` on `soft`; that pair is the only AA-safe combination.

| Status | Base | Strong | Soft |
| --- | --- | --- | --- |
| Success | `#1E8A5F` `--success` | `#156445` `--success-strong` | `#E7F5EE` `--success-soft` |
| Warning | `#B87614` `--warning` | `#8A6216` `--warning-strong` | `#FDF3E3` `--warning-soft` |
| Danger | `#C24A4A` `--destructive` | `#8F3434` `--destructive-strong` | `#FDEDED` `--destructive-soft` |
| Info | `#2F6CB0` `--info` | `#3C5F8C` `--info-strong` | `#EAF1FA` `--info-soft` |

Neutral statuses (archived, not yet handled) use `bg-muted text-subtle-foreground` with a `bg-muted-foreground` dot.

## 3. Typography

Two families, both loaded from `@fontsource-variable` in `packages/ui/src/styles/globals.css`.

- **Plus Jakarta Sans** (`font-heading`) — headings, stat values, section titles.
- **Inter** (`font-sans`, the default) — body, labels, UI text, tables.

| Role | Utility | Weight | Size / line-height |
| --- | --- | --- | --- |
| Display (hero) | `font-heading text-5xl font-extrabold tracking-tight` | 800 | 48 / 1.05 |
| Page title (h1) | `font-heading text-3xl font-bold` | 700 | 30 / 1.2 |
| Section (h2) | `font-heading text-2xl font-bold` | 700 | 24 / 1.3 |
| Card title (h3) | `font-heading text-lg font-semibold` | 600 | 18 / 1.35 |
| Stat value | `font-heading text-2xl font-bold tabular-nums` | 700 | 24 / 1.1 |
| Body large | `text-base` | 400 | 16 / 1.6 |
| Body | `text-sm` | 400 | 14 / 1.6 |
| Label | `text-sm font-medium` | 500 | 14 / 1.4 |
| Caption | `text-xs` | 400 | 12 / 1.4 |
| Micro (pills, tags) | `text-[11px] font-semibold` | 600 | 11 / 1.3 |

Rules:

- Weights are limited to 400, 500, 600, 700, 800. No 300, no 900.
- Numbers in stats, tables and charts use `tabular-nums`.
- Never scale text down to fit. Shorten the copy instead.

## 4. Layout and spacing

- **Grid:** 4px base unit. Use Tailwind's default spacing scale.
- **Page:** desktop reference width 1440, content max-width 1280, page padding `30px` horizontally (`px-7.5` or `px-[30px]`), `20px` top and `26px` bottom.
- **Sidebar:** 264px fixed, `bg-brand`, full height. Topbar: 68px, white, 1px bottom border.
- **Card gaps:** 12px between cards and columns. Page sections: 24–32px.
- **Card padding:** 18px for content cards, 12–14px for stat cards.
- **Breakpoints:** `sm` 640, `md` 768, `lg` 1024, `xl` 1280. The admin layout collapses to the mobile tab bar below `lg`.

## 5. Radius and elevation

| Element | Radius | Utility |
| --- | --- | --- |
| Card, panel | 10–12px | `rounded-lg` / `rounded-xl` |
| Button, input, select | 8–10px | `rounded-md` / `rounded-lg` |
| Icon box | 6–7px | `rounded-md` |
| Pill, badge, avatar | full | `rounded-full` |

`--radius` is 10px. Only cards get a shadow:

```css
--shadow-card: 0 4px 14px rgb(23 63 115 / 0.07); /* shadow-card */
```

Navigation, tables, inputs and pills are flat. Do not stack shadows.

## 6. Status system

Two independent statuses per aspiration, defined in `docs/04-status-aspirasi.md`. Color mapping:

### Moderation

| Status | Tokens | Look |
| --- | --- | --- |
| Menunggu Moderasi | warning | `bg-warning-soft text-warning-strong`, `bg-warning` dot |
| Disetujui / Dipublikasikan | success | `bg-success-soft text-success-strong`, `bg-success` dot |
| Perlu Pemeriksaan Lebih Lanjut | info | `bg-info-soft text-info-strong`, `bg-info` dot |
| Ditolak | danger | `bg-destructive-soft text-destructive-strong`, `bg-destructive` dot |
| Diarsipkan | neutral | `bg-muted text-subtle-foreground`, `bg-muted-foreground` dot |

### Handling

| Status | Tokens | Look |
| --- | --- | --- |
| Diterima / Belum Ditanggapi | neutral | `bg-muted text-subtle-foreground` |
| Dalam Peninjauan | info | `bg-info-soft text-info-strong` |
| Sedang Diproses | warning | `bg-warning-soft text-warning-strong` |
| Selesai | success | `bg-success-soft text-success-strong` |

Both statuses can appear on the same card. They are separate chips, never merged into one.

## 7. Components

Recipes assume the shadcn primitives in `packages/ui/src/components/ui`.

### Card

```tsx
<Card className="border border-border shadow-card ring-0" />
```

White surface, 1px `--border`, `rounded-xl`, `shadow-card`. Use `CardHeader` / `CardTitle` for the 18px heading, `CardDescription` for `text-sm text-subtle-foreground`.

### Stat card

```tsx
<div className="rounded-lg border border-border bg-card p-3.5">
  <div className="flex items-center justify-between">
    <span className="text-xs text-muted-foreground">Total Aspirasi</span>
    <span className="grid size-5 place-items-center rounded-md bg-brand-soft text-brand">
      <Inbox className="size-3" />
    </span>
  </div>
  <p className="font-heading text-2xl font-bold tabular-nums">148</p>
</div>
```

The icon box uses the matching status tint (`bg-success-soft text-success`, and so on). The value is always `font-heading` bold.

### Status pill

```tsx
<span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-strong">
  <span className="size-1 rounded-full bg-warning" />
  Menunggu Moderasi
</span>
```

### Buttons

| Variant | Classes | Use |
| --- | --- | --- |
| Primary | `bg-primary text-primary-foreground hover:bg-primary/90` | One per view: submit, save, publish |
| Secondary | `bg-secondary text-secondary-foreground` | Secondary action next to primary |
| Outline | `border-border bg-card hover:bg-muted` | Filters, date range, export |
| Ghost | `hover:bg-muted` | Icon buttons, table row actions |
| Destructive | `bg-destructive-soft text-destructive-strong hover:bg-destructive/15` | Reject, delete |

Heights: `h-8` small, `h-9` default, `h-10` forms. Icons are 16px (`size-4`), 14px inside small buttons.

### Input and search

`h-10 rounded-lg border-border bg-card`, placeholder `text-muted-foreground`, focus `ring-3 ring-brand/20 border-brand`. Search inputs carry a 16px `Search` icon on the left.

### Table

Header row `bg-muted text-xs font-medium text-muted-foreground`, body rows `border-b border-border`, hover `bg-muted/60`, cell padding `12px 16px`. Status and actions sit in the last columns, right-aligned.

### Sidebar navigation

264px, `bg-brand`, logo block 68px with `bg-action` icon tile. Active item: `bg-white/15 text-white font-semibold`. Inactive: `text-brand-soft/80 hover:bg-white/10`. Section labels: `text-[11px] font-semibold uppercase tracking-wide text-brand-soft/60`.

### Empty and error states

Centered, `max-w-sm`, icon in a 48px `bg-brand-soft text-brand` circle, `font-heading text-lg font-semibold` title, one line of `text-sm text-subtle-foreground`, then a primary or outline action. Error states use `bg-destructive-soft text-destructive-strong` for the icon circle.

## 8. Accessibility

Measured contrast ratios:

| Pair | Ratio | Verdict |
| --- | --- | --- |
| Ink `#10233A` on canvas | 14.77 | AAA |
| Ink 2 `#55677D` on canvas | 5.40 | AA |
| Ink 3 `#8496AA` on canvas | 2.82 | Fails — metadata only |
| White on brand navy | 10.53 | AAA |
| White on teal strong `#0C6E6A` | 6.08 | AA |
| White on teal `#16A6A1` | 3.00 | Large text only — never a button |
| Navy on brand soft | 9.25 | AAA |
| Warning strong on warning soft | 4.98 | AA |
| Success strong on success soft | 6.36 | AA |
| Danger strong on danger soft | 6.83 | AAA |
| Info strong on info soft | 5.76 | AA |

Rules:

- Body text is `text-foreground` or `text-subtle-foreground`. `text-muted-foreground` is for labels, counts and timestamps only.
- Interactive text and icons use `--action-strong`, not `--action`.
- Status chips always pair `*-strong` text with `*-soft` background. Never `base` text on `soft`.
- Focus is always visible: `ring-3 ring-brand/20` plus a `border-brand` change. Do not remove outlines.
- Status is never conveyed by color alone; every chip carries a label.

## 9. Implementation notes

- Tokens live in `packages/ui/src/styles/globals.css` and are re-exported as Tailwind utilities through `@theme inline`. Both `apps/web` and `apps/admin-web` pick them up via `@dinus-aspiration/ui/styles.css`.
- Fonts are loaded from `@fontsource-variable/inter` and `@fontsource-variable/plus-jakarta-sans`, declared in `packages/ui/package.json`. Family names in CSS are `"Inter Variable"` and `"Plus Jakarta Sans Variable"`.
- Hex values are used in `globals.css` instead of `oklch` so the tokens match the `.pen` file exactly and stay easy to diff.
- To re-check the source palette: the `.pen` file is JSON; its last key is `variables`.
- Adding a token means three edits: the value in `:root`, the `--color-*` mapping in `@theme inline`, and a row in this document.
