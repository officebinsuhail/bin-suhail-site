# Site tools

Scripts that generate parts of the static site. They edit the HTML files at the
repository root in place, so run them from a clean working tree and check
`git diff` before committing.

Requires Node 18+ (or Bun). No dependencies, no install step:

```
node tools/industries.mjs
node tools/crumbs.mjs
```

## `industries.mjs` — the ten industry pages

Writes `industries.html` (the hub) and the nine sector pages: `banks.html`,
`exchange-houses.html`, `cash-centres.html`, `hotels.html`, `retail.html`,
`corporate.html`, `education.html`, `real-estate.html`, `construction.html`.

All page copy, per-sector FAQs, equipment cards and specs live in the `sectors`
array at the top of the file — edit there, not in the generated HTML, or the
next run will overwrite it.

The header and footer are **sliced from `careers.html`** at run time, so nav or
footer changes made to that page flow into all ten generated pages. Two things
are re-applied after slicing because `careers.html` cannot know about them:
`aria-current=page` on the Industries nav item, and the `<body data-page>`
attribute.

Each sector page gets three JSON-LD blocks: `Service`, `FAQPage` (from the same
questions rendered on the page) and `BreadcrumbList`.

## `crumbs.mjs` — breadcrumb schema for the hand-written pages

Adds a `BreadcrumbList` block to every page that renders `<nav class="crumbs">`
but is not produced by `industries.mjs` (404, about, careers, contact, cookies,
privacy, products, services, terms, videos). Names are read from the visible
crumb and the last item takes the page's own canonical URL.

Idempotent: an existing BreadcrumbList block is replaced rather than duplicated,
so it is safe to re-run. Run it after `industries.mjs` — it skips the ten
generated pages, since those get their breadcrumb from the generator.

## `reorigin.mjs` — changing the site's absolute origin

Rewrites every absolute self-URL (canonical, `og:url`, `og:image`, hreflang
alternates, JSON-LD `url` fields, `sitemap.xml`, `robots.txt`, plus the `SITE`
constant in `build.py`) from one origin to another:

```
node tools/reorigin.mjs https://officebinsuhail.github.io/bin-suhail-site https://uaeofficeequipment.com
```

Both arguments are required. Also update `SITE` in `tools/site.mjs` — that
constant is what the generators use for anything they write next.

Current origin: `https://officebinsuhail.github.io/bin-suhail-site` (the custom
domain still serves the old template site).

## Checks

Three static checks read the files in the working tree and need no network.
Run them after any regeneration, in this order:

```
node tools/origincheck.mjs
node tools/faqcheck.mjs
node tools/crumbcheck.mjs
```

Or all three at once, which stops only after the last one has run:

```
for f in tools/origincheck.mjs tools/faqcheck.mjs tools/crumbcheck.mjs; do node "$f" || exit 1; done
```

| Script | Asserts |
|---|---|
| `origincheck.mjs` | Every page's canonical and `og:url` equal its own URL on the origin in `tools/site.mjs`, `og:image` is on that origin, every JSON-LD block parses, no stale origin survives, and `sitemap.xml` / `robots.txt` list only that origin. Redirect stubs are expected to carry a relative canonical instead. |
| `faqcheck.mjs` | Each of the nine sector pages carries exactly one `FAQPage` whose question count equals the visible FAQ entries, the hub carries none, and the Industries nav item still has `aria-current=page`. |
| `crumbcheck.mjs` | Every page with a visible breadcrumb has exactly one `BreadcrumbList` in `<head>`, sequential positions, absolute item URLs, names matching the visible trail, and a last item equal to the page's canonical. |

Each prints one line per page and exits non-zero if anything fails, so a
mis-merged header or a dropped schema block shows up immediately.

After pushing, one more check runs against the deployed site rather than the
files on disk:

```
node tools/crumblive.mjs
```

It waits up to four minutes for the GitHub Pages build to serve the current
markup, then fetches five pages and validates the breadcrumb trail over HTTP.
Needs network access; run it only after the push has had time to deploy.

These cover structure, not appearance, and they do not replace Google's own
verdict: paste a live URL into the Rich Results Test to confirm the structured
data qualifies.
