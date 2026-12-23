# Add ai-pace-rs benchmark case study to the portfolio site

This ExecPlan is a living document. The sections `Progress`, `Surprises & Discoveries`, `Decision Log`, and `Outcomes & Retrospective` must be kept up to date as work proceeds. This document must be maintained in accordance with `.agent/PLANS.md` at the repository root.

## Purpose / Big Picture

After this change, a visitor can open `/projects/ai-pace-rs` and read a concrete, verified case study of porting a Python terminal dashboard to Rust: the elapsed-time problem, the cache-first design that fixes it, the benchmark method, the measured numbers (43.5 ms vs 4.76 s warm `--json`, 44.8 ms vs 4.80 s warm frame proxy, 99.1% less time, about 109x faster), the honest caveats, and what still blocks a production cutover. The page renders horizontal comparison bars from a new typed MDX component, and a visible table keeps the numbers readable without color or bar width. The work also adds an unpublished blog draft and a tweet draft, neither of which is published or sent.

The user-visible proof is: `npm run dev`, then `http://localhost:3000/projects/ai-pace-rs` returns 200 and shows the benchmark section; `/projects` and the homepage navigation tile list the new entry; `/blog` does not list the draft.

## Progress

- [x] (2026-12-23 08:46Z) Read AGENTS layers, `.agent/PLANS.md`, `QUICK_SMOKE_TEST.md`, content collection schema, project/blog list routes, MDX component wiring, and theme variables.
- [x] (2026-12-23 08:46Z) Captured baseline `git status --short`; unrelated resume/docs work is dirty and must not be touched.
- [x] (2026-12-23 08:46Z) Verified `ai-pace-rs` has no public GitHub repository, so the project entry omits a GitHub link.
- [x] Add `components/mdx/BenchmarkBars.tsx` plus `app/styles/14-benchmark-bars.css`.
- [x] Wire `BenchmarkBars` into `components/mdx/index.ts`, `mdx-components.tsx`, the `app/projects/[slug]/page.tsx` component map, and the `app/blog/[slug]/page.tsx` map the draft needs to render.
- [x] Add `content/projects/ai-pace-rs/index.mdx`.
- [x] Add `content/blog/ai-pace-rs-benchmark-rust-vs-python/index.mdx` with `status: "draft"`.
- [x] Add `docs/social/ai-pace-rs-benchmark-tweet.md` (254 characters).
- [x] Run `npm run typecheck`, `npm run lint`, `npm run build`.
- [x] (2026-12-23 09:01Z) Verify the route at desktop and mobile widths, confirm the draft stays out of `/blog`, then commit and push only intended files. Evidence: 200 on `/projects/ai-pace-rs`, `/projects`, `/blog`; browser checks at 1440x900 and 390x844 with `scrollWidth === clientWidth` (no horizontal overflow); draft absent from `/blog` and from sitemap/RSS filters; commit `15aea47` pushed to `origin/main`.

## Surprises & Discoveries

- Observation: `content-collections.ts` compiles project and blog MDX itself with `remark-gfm`, `rehype-slug` and `rehype-highlight` for the list/RSS surfaces, while the project detail route re-compiles MDX with `MDXRemote` and its own components map. A new MDX component therefore has to be registered in the route map to render, and registering it in `mdx-components.tsx` alone is not enough.
  Evidence: `app/projects/[slug]/page.tsx` passes `components={{ Admonition, Terminal, Window, Key, Figure }}`.
- Observation: `/blog` filters on `status === 'published'`, so a draft MDX file is compilable content that stays out of the public list.
  Evidence: `app/blog/page.tsx` line 21 `.filter((blog) => blog.status === 'published')`.
- Observation: `NEXT_PUBLIC_SITE_URL` in the local `.env.local` is `http://localhost:3000`, which is not a usable public URL for the tweet draft. The deployed domain documented in `docs/ops/DEPLOY_RECOVERY.md` is `kevin-mok.com`.
  Evidence: `.env.local:66`, `rebuild-restart-portfolio.sh:6`.
- Observation: A concurrent editing pass revised the project MDX prose, trialed a duplicate Markdown table beside the component, then removed it again, and made `formatSeconds` keep two decimals so `4.80 s` renders exactly instead of collapsing to `4.8 s`. The final shape keeps the component's own semantic table as the color-free fallback; that satisfies the requirement without a second, narrow repeated table on mobile.
  Evidence: `content/projects/ai-pace-rs/index.mdx` lines 37-55, `components/mdx/BenchmarkBars.tsx` lines 23-26.

## Decision Log

- Decision: Render `BenchmarkBars` as a small table whose cells contain CSS-variable-styled bars, instead of a bar chart of divs.
  Rationale: A table is the accessible, color-free reading path the task requires; the bars are decoration on top of exact numbers.
  Date/Author: 2026-12-23 / agent
- Decision: Keep the bar widths as inline `style` width percentages.
  Rationale: The repo styles with CSS variables but widths are data-derived; a narrow inline style is the smallest justified exception, matching the existing component style.
  Date/Author: 2026-12-23 / agent
- Decision: Add `app/styles/14-benchmark-bars.css` and import it in `app/globals.css`.
  Rationale: Repository convention keeps styling modular in `app/styles/`, and responsive type sizing is easier to keep readable there than in utility class soup.
  Date/Author: 2026-12-23 / agent
- Decision: Omit `github` from project frontmatter.
  Rationale: `gh repo view Kevin-Mok/ai-pace-rs` returns "Could not resolve to a Repository", so no public source link exists to cite.
  Date/Author: 2026-12-23 / agent
- Decision: Tweet draft references `kevin-mok.com/projects/ai-pace-rs` instead of `NEXT_PUBLIC_SITE_URL`.
  Rationale: The environment value is a localhost placeholder, which the task calls ambiguous; the deployed domain is documented in the ops runbook.
  Date/Author: 2026-12-23 / agent
- Decision: `BenchmarkBars` itself is the color-free table fallback; no duplicate Markdown table on the project page.
  Rationale: The component renders a semantic table with exact ms/s values and the computed time cut, so screen readers, reader mode and no-CSS rendering all keep the numbers. A second table only repeated them and hyphenated badly at 390 px.
  Date/Author: 2026-12-23 / agent

## Outcomes & Retrospective

Delivered and verified on 2026-12-23. `/projects/ai-pace-rs` renders from the project collection with the exact numbers: warm `--json` 43.5 ms versus 4.76 s, warm `--once --plain --wide` 44.8 ms versus 4.80 s, 99.1% less time, about 109x faster, plus cold `--watch` 1.0 ms first frame and 5 frames in 5 s. The page states the warm-cache and single-machine caveats and keeps Python `ai-pace` as the production dashboard.

`BenchmarkBars` renders a semantic table (exact ms/s values and the computed time cut) with decorative, `aria-hidden` proportional bars. It renders in the project page, the draft blog route and any MDX surface that registers it. Desktop (1440x900) and mobile (390x844) checks showed no horizontal page overflow and readable labels; `npm run typecheck`, `npm run lint` and `npm run build` all exited 0.

Residual risks and gaps: the draft blog post is not listed on `/blog` and is excluded from the sitemap and RSS feeds, but Next.js still prerenders `/blog/ai-pace-rs-benchmark-rust-vs-python` as a direct URL, the same behavior every status value shares today. The homepage `NavigationTile` consumes `allProjects`, but its pre-existing `hiddenSections` set still hides the whole projects directory on the homepage, so no homepage copy was changed. The ai-pace-rs source repository is private; the page therefore cites the benchmark command, not a code link.

Nothing was published from the blog pipeline and no social API was called.

## Context and Orientation

This repository is a Next.js 15 App Router portfolio site. Theme colors are CSS custom properties defined in `app/styles/01-theme-variables.css` (`--theme-text`, `--theme-surface`, `--theme-border`, `--theme-text-dimmed`, `--accent-color`, `--theme-success`, `--theme-warning`). All three themes (Tokyo Night, Nord, Solarized Light) override those variables, so components must use the variables and never hard-coded colors.

Project pages are MDX files at `content/projects/<slug>/index.mdx`. Their frontmatter is validated by the Zod `projectSchema` in `content-collections.ts`, which produces the `allProjects` collection used by `/projects`, the homepage `NavigationTile`, the sitemap, and the detail route `app/projects/[slug]/page.tsx`. Adding a project directory therefore integrates it everywhere with no navigation edits. Blog files work the same way through `content/blog/<slug>/index.mdx` and the `blogSchema`; `status: "draft"` keeps a post out of `/blog`, RSS and the JSON feed.

Custom MDX components live in `components/mdx/`, are re-exported from `components/mdx/index.ts`, registered globally in `mdx-components.tsx`, and additionally registered in each route's `MDXRemote` components map. The existing `Figure` component shows the house pattern: a typed props interface, Tailwind layout classes, and theme colors through `style` with `var(--...)`.

`ai-pace` is the original Python terminal quota dashboard; `ai-pace-rs` is a side-by-side Rust port that renders the same table, JSON and harness prompts but paints frames from pre-parsed caches instead of re-reading SQLite history and possibly fetching on the frame path. The Rust binary is not the production default; Python still serves that role.

## Plan of Work

Create `components/mdx/BenchmarkBars.tsx` exporting an interface `BenchmarkRow` with `label: string`, `rustMs: number`, `pythonMs: number`, `note?: string`, and a component with props `rows: BenchmarkRow[]` and optional `caption?: string`. Render a semantic `<table>` with a caption when provided, a header row (Workload, Rust, Python, Time cut), and one body row per benchmark. Each body row shows the label plus optional note, the exact Rust milliseconds, the exact Python time converted to seconds, the computed time-cut percentage, and two `aria-hidden` horizontal bars whose widths are `rustMs / pythonMs` and `100%` of the wider Python value. Format numbers with `Intl.NumberFormat`-free helpers that match the source numbers exactly (`43.5 ms`, `4.76 s`, `99.1%`).

Create `app/styles/14-benchmark-bars.css` with `.benchmark-bars` table rules (border color, compact type, wrapping labels) and bar track/fill rules using theme variables, plus a dark-tint fallback for the Python bar so it stays visible on every theme. Import the file at the end of the existing `@import` list in `app/globals.css`.

Export `BenchmarkBars` and the `BenchmarkRow` type from `components/mdx/index.ts`, register the component in `mdx-components.tsx`, and add it to the `MDXRemote` components map in `app/projects/[slug]/page.tsx`.

Write `content/projects/ai-pace-rs/index.mdx` with exactly: `title: "ai-pace-rs"`, `slug: "ai-pace-rs"`, a summary under about 180 characters, `date: "2026-12-23"`, tags `rust`, `performance`, `benchmarks`, `developer-tools`, `caching`, tech `Rust`, `Cargo`, `SQLite`, `Python`, `status: "development"`, `featured: true`, and no `github` field. The body explains the problem, the cache-first design, the benchmark method (`scripts/executable_ai-pace-rs-bench --runs 10 --plain`, exit 0, all budgets A1/A2/A3/A4/A4F/A5 passing at load 2.68 on 12 cores), the exact results through `<BenchmarkBars>`, the caveats (warm-cache, single machine), and the remaining cutover work while stating plainly that Python `ai-pace` remains the production dashboard.

Write `content/blog/ai-pace-rs-benchmark-rust-vs-python/index.mdx` with a valid blog frontmatter block including `status: "draft"`, the same exact numbers, the engineering story, method, caveats and cutover work.

Write `docs/social/ai-pace-rs-benchmark-tweet.md` with a short intro line and one fenced-ready tweet body of 280 characters or fewer that states the exact measurable result and points at `kevin-mok.com/projects/ai-pace-rs`.

## Concrete Steps

Work from `/home/kevin/coding/portfolio-site`. After editing, run:

    npm run typecheck
    npm run lint
    npm run build

Expect typecheck to print nothing and exit 0, lint to report no errors, and build to finish with the `/projects/ai-pace-rs` route listed. Then start `npm run dev` (or `serve-web`) and check the route, `/projects`, `/blog`, and screenshots at desktop and 390px mobile width.

## Validation and Acceptance

Acceptance: `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/projects/ai-pace-rs` prints `200`; the page text contains `99.1%`, `4.76 s`, `109x`; `/projects` lists `ai-pace-rs`; `/blog` does not list the draft title; the tweet body is 280 characters or fewer; `git status --short` shows only the intended new files plus the pre-existing unrelated dirty work.

## Idempotence and Recovery

All edits are additive new files plus three small registration edits and one CSS import. Re-running the commands is safe. If a check fails, fix the code rather than weakening content. Nothing in this plan publishes a blog post or sends a tweet.

## Artifacts and Notes

Baseline dirty work captured before editing: modified resume/docs/AGENTS files and untracked `docs/postmortem/*`, `plans/*`, `prompts/*`, `.aws`. Those belong to other sessions and are excluded from the commit.

## Interfaces and Dependencies

In `components/mdx/BenchmarkBars.tsx`:

    export interface BenchmarkRow {
      label: string;
      rustMs: number;
      pythonMs: number;
      note?: string;
    }

    export function BenchmarkBars({ rows, caption }: { rows: BenchmarkRow[]; caption?: string }): JSX.Element

No new npm dependency is added; React and Tailwind are already present.
