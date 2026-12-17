# Git Productivity Dashboard

A self-hosted engineering productivity dashboard that syncs PR data from GitHub into a local SQLite database and visualizes team metrics. Built for engineering leaders tracking ~30 engineers across multiple repos and orgs.

## Setup

```bash
npm install
npm run db:migrate
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) and configure your GitHub PAT and repositories in **Settings**.

### GitHub authentication

GitHub authentication can be configured in either of two ways:

1. Set `GITHUB_PAT` in `.env.local`:

   ```bash
   GITHUB_PAT=github_pat_...
   ```

   Restart the dev server after changing `.env.local`. The app will use this
   token without storing it in the local SQLite database. If a token is also
   saved through Settings, the saved token takes precedence.

2. Configure GitHub OAuth with `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`,
   then use **Settings** -> **Sign in with GitHub**. OAuth stores the resulting
   token in the local SQLite database.

When using `GITHUB_PAT`, the app only reads repositories that you add in
**Settings** as `owner/repo`; it does not auto-discover or sync every repository
the token can access.

For a fine-grained PAT:

- Set **Repository access** to **Only selected repositories**.
- Select the repositories you plan to add in Git Pulse.
- Set repository **Pull requests** permission to **Read**.
- Leave other repository permissions unset. **Metadata: Read** is included
  automatically by GitHub for selected repositories.

### Weekly AI summaries

Weekly summaries require an Anthropic API key. Configure it in either place:

1. Set `ANTHROPIC_API_KEY` in `.env.local` and restart the dev server:

   ```bash
   ANTHROPIC_API_KEY=sk-ant-...
   ```

2. Enter the API key in **Settings** under **Claude Code Analytics**. The
   Settings value takes precedence over `.env.local` when both are present.

### Good reviews from Zeus

The leaderboard can show a **Good reviews** column: Frost-dex awards Faraday
gives for helpful human reviews of other people's PRs. Zeus leaves out reviews
of PRs the reviewer worked on, including bolt PRs they launched, owned or
claimed. Set both in `.env.local` and restart the dev server:

```bash
ZEUS_URL=https://your-zeus-host
ZEUS_DINO_TOKEN=boltdino_...   # mint one in Zeus (Dino-dex API tokens)
```

The column is hidden when either is unset or Zeus is unreachable.

## What it tracks

- **Team Throughput** — weekly PRs merged, lines of code, PRs per contributor
- **Average PR Size** — lines changed per PR over time
- **Time to Merge** — p50/p75/p90 from ready-for-review to merge
- **Review Velocity** — median time to first human review (bots excluded)
- **Review Load** — reviews given per person
- **Code Churn** — percentage of new lines modified again within a rolling window
- **Open PR Aging** — currently open PRs with color-coded age bands
- **Leaderboard** — top/bottom contributors by PRs, lines, reviews, merge speed
- **Outlier Detection** — statistical, top/bottom, and trend-based alerts
- **Person Detail** — per-engineer weekly activity chart and PR history

## Pages

| Route | Description |
|---|---|
| `/dashboard` | Summary cards, outlier alerts, throughput chart |
| `/leaderboard` | Ranked table of engineers (click a row for detail) |
| `/person/[login]` | Individual engineer's weekly PRs, reviews, lines + PR table |
| `/trends` | Time-series charts for all metrics |
| `/prs` | Open PR aging table |
| `/outliers` | All detected outliers grouped by type |
| `/settings` | GitHub PAT, repos, file exclusion globs, churn config |

## Tech stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Tailwind CSS 4** with a dark theme ("Midnight Observatory")
- **Drizzle ORM** + better-sqlite3 (local file at `./data/productivity.db`)
- **Recharts** for all charts
- **Octokit** for GitHub API (GraphQL for bulk PR data, REST for per-file stats)

## Data sync

Click "Sync Now" in Settings or POST to `/api/sync`. The initial sync pulls 6 months of history. PRs are fetched via GitHub GraphQL (paginated by `updatedAt`), then per-file stats via REST. File exclusion globs (configured in Settings) are applied to compute `filteredAdditions`/`filteredDeletions`.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run db:generate` | Generate Drizzle migrations from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Open Drizzle Studio to inspect the database |
