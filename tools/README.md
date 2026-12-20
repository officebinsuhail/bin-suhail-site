# Site tools

Scripts that generate parts of the static site. They edit the HTML files at the
repository root in place, so run them from a clean working tree and check
`git diff` before committing.

Requires Node 18+ (or Bun). No dependencies, no install step:

```
node tools/industries.mjs
node tools/products.mjs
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

## `products.mjs` — the product pages

Writes one page per model in `catalog.js` (26 pages at present, for example
`ih-110.html`, `xpecto.html`, `bps-c2-3.html`), links each card on `products.html`
to its page, and refreshes their entries in `sitemap.xml` (idempotent — an
existing entry is replaced, never duplicated). It stops with an error if a
catalogue product has no page copy.

The catalogue data comes from `window.BS_CATALOG` in `catalog.js`, which every
page loads as a shared, cacheable script. Brand, model, category, description and
the three highlights cannot drift between the collection page and a product page.
The headline, "who it suits" and "before you buy" copy is authored in the `pages`
array in this file — edit it there, not in the generated HTML.

Each page gets `Product` and `BreadcrumbList` JSON-LD, a 3-item visible
breadcrumb (Home / Products / model) and a film button where the catalogue has
a video. Cards on `products.html` link to these pages from the model name.

`Product` here carries no `offers`: there are no published prices, and
inventing one to satisfy a rich result would be a false claim. The markup is
valid and describes the machine; Google's product rich result additionally
wants price or review data, so expect the entity signals rather than a price
snippet.

Adding a product to the catalogue means adding an entry to `pages` with the same
`id`; the script fails loudly on an unknown or missing id.

## Assets

`style.css` holds the shared rules. Three page sheets sit beside it and are
linked only by the pages that use them: `assets/css/home.css` (index.html),
`assets/css/collection.css` (products.html, services.html) and
`assets/css/videos.css` (videos.html). When a rule moves between the sheets, keep
the class names covered by the page that links it.

`catalog.js` carries the catalogue. `products.mjs` reads it and writes it, so
change the catalogue on `products.html` and re-run that tool.

`app.js` is the shared core: header, nav, cookie banner, modal, palette, filters
and the funnel tracking. The three tools that only a few pages use live in their
own files and are linked just by those pages, after `app.js`:

| File | Linked by | Contains |
|---|---|---|
| `finder.js` | `products.html`, `services.html` | product finder, service router |
| `compare.js` | `products.html` | compare tray and matrix |
| `form.js` | `contact.html` | contact/quote form and its validation |

They read the shared helpers from `window.BS`, which `app.js` fills in. They wait
for `DOMContentLoaded` (deferred scripts run at `readyState: interactive`, before
that event), so the core has already built the modal they call.

`app.js` also fetches `chat.js` when the page is idle, and the home page's
`viewer3d.js` when the 3D section comes within 700 px of the viewport, so neither
costs anything on the first paint. The chat nudge still fires nine seconds after
`chat.js` loads.

## `domainmove.mjs` — moving to the custom domain

```
bun tools/domainmove.mjs binsuhail.ae
```

One command for the cutover: it rewrites every absolute self-URL (the same work
as `reorigin.mjs`), points `SITE` in `tools/site.mjs` at the new origin, and
writes the `CNAME` file GitHub Pages needs. It refuses a bare host it cannot
parse and stops before writing `CNAME` if the rewrite fails.

Before touching a file it runs a DNS preflight over DNS-over-HTTPS: the apex `A`
records must all be the four GitHub Pages addresses and `www` must point at
`officebinsuhail.github.io`. If they do not, it stops with nothing changed.
`--check` runs only that preflight (exit 1 = not ready), and `--force` moves
anyway when the resolver cannot be reached or the records are deliberately
elsewhere.

Do not commit `CNAME` until the DNS records are live — Pages starts redirecting
the `github.io` URL to the custom domain as soon as the file is on the branch.

| Record | Name | Value |
|---|---|---|
| `A` | `@` | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `CNAME` | `www` | `officebinsuhail.github.io` |

Check the live picture at any time with `bun tools/domainmove.mjs
binsuhail.ae --check`.

The custom domain serves the repository at the root, so `/bin-suhail-site`
disappears from every URL. Afterwards run the three checkers, and tick
"Enforce HTTPS" in Settings → Pages once the certificate is issued.

## Measurement

The pages emit funnel events (`finder_complete`, `compare_open`, `quote_sent`,
`chat_open`, `whatsapp_click`, …) through `window.bsTrack` in `app.js`. They
always land in `window.dataLayer` and the last 40 stay in `localStorage.bs_events`
for inspection; a provider only receives them after the visitor chooses
"Accept all".

To switch a provider on, fill in the `ANALYTICS` constant near the top of
`app.js` (or set `window.BS_ANALYTICS` from an inline script before `app.js`):

```js
var ANALYTICS = { provider: 'umami', id: 'THE-WEBSITE-ID' };   // or
var ANALYTICS = { provider: 'plausible', id: 'binsuhail.ae' }; // or
var ANALYTICS = { provider: 'goatcounter', id: 'binsuhail' };  // code, not URL
```

The matching script is then fetched once, after consent, and events raised
while it downloads are replayed in order. With both fields empty no third-party
script is requested at all. A self-hosted collector can instead be set with
`window.BS_ANALYTICS_ENDPOINT`, which receives a JSON `{name, props}` POST.

## `reorigin.mjs` — changing the site's absolute origin

Rewrites every absolute self-URL (canonical, `og:url`, `og:image`, hreflang
alternates, JSON-LD `url` fields, `sitemap.xml`, `robots.txt`, plus the `SITE`
constant in `tools/legacy/build.py`) from one origin to another:

```
node tools/reorigin.mjs https://officebinsuhail.github.io/bin-suhail-site https://uaeofficeequipment.com
```

Both arguments are required. Also update `SITE` in `tools/site.mjs` — that
constant is what the generators use for anything they write next.

Current origin: `https://officebinsuhail.github.io/bin-suhail-site` (the custom
domain still serves the old template site).

## Retired: `legacy/build.py`

The original generator lives in `tools/legacy/` and must not be run — every page
it writes has been hand-edited since, so running it deletes the current nav,
schema, form markup and redirect handling. See `tools/legacy/README.md`. Only
`reorigin.mjs` touches it, to keep its `SITE` constant in step.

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
