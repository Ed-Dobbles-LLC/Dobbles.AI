# Dobbles.AI — Project Instructions

All standards, behavioral contract, brand, stack, and deployment rules live in DOCTRINE.md.
Read DOCTRINE.md as the single source of truth for this project.
Project-specific context (what we're building, current state, constraints) lives in PROJECT.md.

## Repo Layout

Two apps in one repo, sharing components:

**Public portfolio** — `/`, `/about`, `/projects`, `/projects/:slug`, `/contact`, `/login`
- Components in `src/components/site/` (SiteNav, SiteFooter)
- Pages use semantic Tailwind tokens (`bg-primary`, `text-foreground`)

**Private hub** — `/hub` (behind Supabase magic-link auth)
- Widgets: LaunchButtons (quick-launch grid), MyTools (Railway app links), VocabBox (Supabase-backed, 364 words), RecipeCard (TheMealDB API), FactBox (uselessfacts API), HeadlinesBox (Hacker News via edge function)
- **LaunchButtons** (`src/components/LaunchButtons.tsx`): Grid of icon buttons for Google apps, AI tools, and productivity apps. Each entry has `name`, `url`, `icon`, `tier`, plus `identity` (primary tier) or `family` (secondary tier). Primary tier renders one row per identity: Dobbles.AI (navy), Hoodie (green, `ed@hoodieanalytics.com`), personal/general (slate). Claude has no per-account URL. Claude Team Dobbles and Claude Hoodie open plain `claude.ai` (whatever account the browser is in). Claude Ed / Ed Ultra / Ed2 use the custom `edclaude://` protocol: a launcher on Ed's Windows PC (`tools/edclaude-launcher/`, installed with `Install-EdClaude.cmd`) opens claude.ai in a dedicated Chrome profile per account (`Claude-Ed`, `Claude-EdUltra`, `Claude-Ed2`). Without the launcher installed those three buttons do nothing.
- **EdStateBox** (`src/components/EdStateBox.tsx`): top panel of the hub since 2026-12-19. Shows Ed State, the shared brief all of Ed's Claude accounts read (separate Railway project `ed-state`, store in Neon): the next 3 days of calendar across identities, mail that needs him, open commitments, what his Claude sessions logged, and which Claude accounts are reading. It calls this site's own `GET /api/ed-state` in `server.js`, which checks the Supabase session and allowlist, then fetches the brief with `ED_STATE_TOKEN` (Railway variable on this service; optional `ED_STATE_URL`). The token is a private key: never put it, or any Ed State link, in `src/` — everything there ships in the public bundle. The cockpit and setup links reach the browser only inside that signed-in API response.
- **MyTools** (`src/components/MyTools.tsx`): Card list of tools the user has built (One Inbox, Job Hunt, AR Intel, Menu Intelligence, AI CPO, Org Chart). Each entry has `name`, `description`, `url`, `icon`, `status`. When the user asks to add a new tool/app, add it here. Note: `status` is a hard-coded literal, not a live reachability check — a tile can read LIVE while its target returns 404. Verify the URL before setting it.
- All widget components use semantic tokens (`bg-primary`, `bg-accent`, `bg-secondary`, `text-primary`, `text-accent`)
- **Site palette:** the whole site (public pages, hub, `/mip`, `/mip/brands`) wears The Signal System v2.0 — the Dobbles.AI brand standard since 2026-12-04, whose colours match Hoodie Analytics' palette — in a light scheme: Mist page `#F1F4F8`, white cards, Slate text `#334155`, Signal Green `#008F5E` (rules, rings, fills without text), Deep Green `#00704A` (green text, and any green fill under white text), Signal Navy `#1C3563` (nav, hero), Logo Green `#50BB80` (the accent on navy). White text never sits on Signal Green. Tokens live in `:root` in `src/index.css` (header comment lists the palette). Pages with inline styles use the same hex values directly. `/mip/ops` keeps its own self-contained dark console palette. `src/pages/Home.tsx` is unrouted legacy and still carries retired colours.
- **Favicon:** `public/favicon.svg`, `favicon.ico` (16/32/48) and `apple-touch-icon.png` are the signal-stack mark on a Signal Navy tile, drawn with the brand skill's logo geometry. (Until 2026-12-04 `favicon.ico` was Lovable's default heart icon.) The full logo files live in the `dobbles-brand-check` skill, not in this repo.

## Current Deployment

- **Hosting:** Railway (`node server.js`: Express serving `dist/` plus the signed-in `/api/mip-proxy/*` and `/api/ed-state` routes)
- **Domain:** `dobbles.ai` (custom domain on Railway — must be added manually in Railway dashboard if redeployed)
- **Build:** `npm ci && npm run build` (see `railway.toml`)
- **Auto-deploy:** Railway watches the branch set in Railway dashboard → Settings → Source → "Branch connected to production". Ensure this is set to `main`. (It was previously misconfigured to an old `claude/*` branch, which caused deploys to silently use stale code.)
- **Supabase:** Handles auth, contacts table, vocabulary table, edge functions

### Deployment Workflow (Claude Code sessions)

Claude Code can only push to `claude/*` branches, not `main` directly. To get changes deployed:

1. Commit and push changes to the `claude/<branch-name>` feature branch
2. The user merges the PR on GitHub (`claude/<branch>` → `main`)
3. Railway auto-deploys from `main`

**Important:** Always ensure the feature branch is rebased on `origin/main` before pushing, so the PR merges cleanly. If the branch has diverged, reset it with `git checkout -B <branch> origin/main` and re-apply changes.

## Auth

Magic link auth works end-to-end. Supabase Site URL is set to `https://dobbles.ai`. The `Login.tsx` component uses `window.location.origin` for `emailRedirectTo`.

## Known Deviations from Doctrine

### Colors — no deviation (since 2026-12-04)
Ed rebranded Dobbles.AI on 2026-12-04 (his instruction). The brand standard is now The Signal System v2.0 — navy / green / mist — and DOCTRINE.md §5, the `dobbles-brand-check` skill and this site agree. The earlier palette (coral `#DB5461`, navy `#060A57`, steel `#225A8E`, dark surfaces, teal) is retired: do not reintroduce it, and do not "fix" anything back to it. `/playbook/brand`, §5 of the published doctrine article and the downloadable doctrine zip were updated the same day.

### Fonts — no deviation
The site is Montserrat throughout, as the doctrine specifies (`.font-serif` and `.font-sans` both resolve to Montserrat in `src/index.css`). The one exception is `/mip/ops`, which sets DM Sans inline on its console.

### Dark Mode — none
The site is light-only, which is also the doctrine default now. `<html>` carries no `class="dark"` and there is no theme toggle; `:root` holds the only token set.

### Stack
React + Supabase instead of doctrine's default Python + Railway. Justified: this is a frontend-only site. See PROJECT.md for details.

## Supabase
- **Project ID:** `xwguviuinmafenlqwtka`
- **Client:** `src/integrations/supabase/client.ts` (URL and anon key are hardcoded, not from env vars — Lovable-generated pattern)
- **Tables:** `contacts` (form submissions), `vocabulary` (364 Spanish word pairs)
- **Edge Functions:** `fetch-news` (Hacker News)
- **Auth:** Magic link email, RLS on both tables
- **Env vars:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (referenced in `.env` but the client.ts file doesn't actually read them — it uses hardcoded values)

## Dev
```
npm run dev        # port 8080
npm run build      # production build → dist/
```
60+ shadcn/ui files in `src/components/ui/` — stock components, don't modify unless necessary.
This repo is the sole source of truth. No external tools (Lovable, etc.) push to it.

## Remaining lint issues
2 errors in stock shadcn/ui files (`command.tsx`, `textarea.tsx`) — empty interface types. Not worth modifying stock components.
8 warnings — all `react-refresh/only-export-components` in shadcn/ui and AuthProvider. Expected.

## Next Steps (prioritized)

1. **Supabase client cleanup** — Consider reading URL/key from env vars instead of hardcoded values (low priority, Lovable pattern).
