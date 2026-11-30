# Retired: `build.py`

This is the original generator that wrote the site from `data.py` in a single
pass. It is **not** part of the workflow and must not be run.

Every page it produces has been hand-edited since it last ran. The changes that
exist only in the HTML, not in `data.py`, include:

- the 7-item header nav (Home removed, Industries and Careers added),
- the `LocalBusiness`, `BreadcrumbList` and `Service` JSON-LD blocks,
- the Netlify-Fields markup and the asynchronous submit handler on the contact
  form,
- the industry links on the home page and in the footer,
- the `Contact.html` fallback in `404.html` and the 16 redirect stubs.

Running `build.py` overwrites `index.html`, `products.html`, `videos.html`,
`services.html`, `about.html`, `contact.html`, `privacy.html` and `terms.html`,
deleting all of the above without a warning.

It is kept for two reasons: it documents how the first version of the site was
assembled, and `tools/reorigin.mjs` still rewrites the `SITE` constant inside it
so a host change leaves no stale absolute URL anywhere in the repository.

The catalogue itself (`../data.py`) is still the reference copy of the product,
video, authorisation and FAQ data — read it, do not regenerate the pages from
it. New pages are produced by `tools/industries.mjs` and `tools/products.mjs`.
