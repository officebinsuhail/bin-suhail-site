#!/usr/bin/env python3
"""RETIRED — DO NOT RUN.

This built the original site from data.py in one pass. The pages it wrote
(index, products, videos, services, about, contact, privacy, terms) have been
hand-edited many times since: the 7-item nav, the industry links, the
LocalBusiness/BreadcrumbList blocks, the Netlify form markup and the
Contact.html fallback in 404.html all live only in the HTML.

Running this would silently revert all of it. It is kept for reference and for
`tools/reorigin.mjs`, which still rewrites the SITE constant below when the
site's origin changes. The catalogue data lives in ../data.py; the pages are
the source of truth.

    python3 tools/legacy/build.py   # DON'T
"""
import html, json, os
from data import *

ROOT = os.path.dirname(os.path.abspath(__file__))
E = html.escape
CAT = {c["id"]: c for c in CATEGORIES}
PBY = {p["id"]: p for p in PRODUCTS}
VIDEO_PRODUCTS = [p for p in PRODUCTS if p["video"]]
SITE = "https://officebinsuhail.github.io/bin-suhail-site"

LOGO = """<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7d9b"/><stop offset="1" stop-color="#9e1f40"/></linearGradient></defs>
  <rect x="1" y="1" width="46" height="46" rx="13" fill="#0c1a3a" stroke="rgba(255,255,255,.14)"/>
  <path d="M7 31.5C10.5 16 23.5 8 40.5 11" fill="none" stroke="url(#lg)" stroke-width="3" stroke-linecap="round"/>
  <text x="24" y="33" text-anchor="middle" font-family="Clash Display, sans-serif" font-weight="600" font-size="16.5" fill="#f4f6fb" letter-spacing=".3">BS</text>
</svg>"""

NAV = [("index.html", "Home"), ("products.html", "Products"), ("videos.html", "Videos"),
       ("services.html", "Services"), ("about.html", "About"), ("contact.html", "Contact")]

I = {
 "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 "pin": '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 "play": '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
 "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
 "menu": '<path d="M4 7h16M4 12h10M4 17h16"/>',
 "close": '<path d="M6 6l12 12M18 6 6 18"/>',
 "shield": '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
 "wrench": '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1-2-2z"/>',
 "truck": '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
 "spark": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
 "check": '<path d="m5 12 4.5 4.5L19 7"/>',
 "search": '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
 "chat": '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
 "bank": '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
 "vault": '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M12 8v1M12 15v1M8 12h1M15 12h1"/>',
 "exchange": '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 "cart": '<path d="M3 4h2l2.5 11h10L20 7H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
 "star": '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
 "office": '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
 "compare": '<path d="M8 4v16M16 4v16M4 8h8M12 16h8"/>',
 "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 "doc": '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 "up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
 "send": '<path d="M4 12 20 4l-6 16-3-7z"/>',
 "cookie": '<path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5z"/><circle cx="9" cy="11" r="1"/><circle cx="14" cy="15" r="1"/><circle cx="9" cy="16" r="1"/>',
}
def ic(n, cls=""): return f'<svg class="ic {cls}" viewBox="0 0 24 24" aria-hidden="true">{I[n]}</svg>'
WA_SVG = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>'
SVC_ICONS = ["spark", "wrench", "shield", "doc", "office", "vault", "chat"]
IND_ICONS = ["bank", "vault", "exchange", "cart", "star", "office"]

def tel(n): return "tel:" + n.replace(" ", "")
def img(pid): return f"./assets/products/{pid}.webp"
def cut(pid): return f"./assets/cut/{pid}.webp"

CATALOG_JSON = json.dumps([{
    "id": p["id"], "brand": p["brand"], "model": p["model"], "cat": p["cat"], "catName": CAT[p["cat"]]["name"],
    "desc": p["desc"], "points": p["points"], "video": p["video"]} for p in PRODUCTS], ensure_ascii=False)

# ------------------------------------------------------------------ shell
def head(title, desc, page, path):
    ld = {"@context": "https://schema.org", "@type": "LocalBusiness", "name": COMPANY, "foundingDate": "2005",
          "telephone": [PHONE_1, PHONE_2], "email": EMAIL, "url": SITE,
          "address": {"@type": "PostalAddress", "streetAddress": "Palace Tower, Office 205, Dubai Silicon Oasis", "addressLocality": "Dubai", "addressCountry": "AE"}}
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{SITE}/{path}">
<meta name="theme-color" content="#050b1a">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="./assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600&f[]=satoshi@400,500,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="./style.css">
<script>document.documentElement.classList.add('js');window.BS_CATALOG={CATALOG_JSON};</script>
<script src="./effects.js" defer></script>
<script src="./app.js" defer></script>
<script src="./chat.js" defer></script>
<script type="application/ld+json">{json.dumps(ld)}</script>
</head>
<body data-page="{page}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span data-progress></span></div>
<div class="grain" aria-hidden="true"></div>
<div class="cursor-glow" aria-hidden="true" data-cursor></div>
"""

def header(page):
    links = "".join(f'<li><a href="./{h}"{" aria-current=page" if h.startswith(page) else ""}>{t}</a></li>' for h, t in NAV)
    return f"""<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="brand" href="./index.html" aria-label="{COMPANY} — home">{LOGO}
      <span class="brand__text"><span class="brand__name">Bin Suhail</span><span class="brand__legal">Office Equipment Trading LLC</span></span></a>
    <nav class="nav" aria-label="Main" data-nav><ul>{links}</ul>
      <div class="nav__mobile-extra"><a class="btn btn--maroon" href="./contact.html">Request a quote</a><a class="nav__tel" href="{tel(PHONE_1)}">{ic('phone')}{PHONE_1}</a></div></nav>
    <div class="hdr__actions">
      <button class="hdr__search" type="button" data-palette-open aria-label="Search the site">{ic('search')}<span>Search</span><kbd>⌘K</kbd></button>
      <a class="btn btn--maroon btn--sm hdr__cta" href="./contact.html" data-magnetic>Get a quote</a>
      <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" data-nav-toggle><span></span><span></span></button>
    </div>
  </div>
</header>
<main id="main">
"""

def footer():
    cats = "".join(f'<li><a href="./products.html#{c["id"]}">{c["plural"]}</a></li>' for c in CATEGORIES)
    pages = "".join(f'<li><a href="./{h}">{t}</a></li>' for h, t in NAV[1:])
    return f"""</main>
<footer class="ftr">
  <canvas class="ftr__shader" data-shader="soft" aria-hidden="true"></canvas>
  <div class="wrap">
    <div class="ftr__cta glass">
      <div><p class="eyebrow">Talk to our team</p>
        <h2 class="ftr__title">Specify, supply and service — <span class="grad">from one trusted Dubai partner.</span></h2></div>
      <div class="ftr__cta-actions">
        <a class="btn btn--maroon btn--lg" href="./contact.html" data-magnetic>Request a quote {ic('arrow')}</a>
        <button class="btn btn--glass btn--lg" type="button" data-chat-open>{ic('spark')}Ask Bin Suhail AI</button>
      </div>
    </div>
    <div class="ftr__grid">
      <div class="ftr__about">
        <a class="brand" href="./index.html">{LOGO}<span class="brand__text"><span class="brand__name">Bin Suhail</span><span class="brand__legal">Office Equipment Trading LLC</span></span></a>
        <p>{COMPANY} has operated since 2005, incorporated in Dubai, UAE — specialised in office equipment for the banking and financial sector.</p>
        <a class="ftr__wa" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">{WA_SVG}Chat on WhatsApp</a>
      </div>
      <div><h3>Products</h3><ul>{cats}</ul></div>
      <div><h3>Company</h3><ul>{pages}</ul></div>
      <div class="ftr__contact"><h3>Contact</h3><ul>
        <li>{ic('pin')}<span>{'<br>'.join(ADDRESS_LINES)}</span></li>
        <li>{ic('phone')}<span><a href="{tel(PHONE_1)}">{PHONE_1}</a><br><a href="{tel(PHONE_2)}">{PHONE_2}</a></span></li>
        <li>{ic('mail')}<a href="mailto:{EMAIL}">{EMAIL}</a></li></ul></div>
    </div>
    <div class="ftr__base">
      <span>© <span data-year>2026</span> {COMPANY}. All rights reserved.</span>
      <span class="ftr__legal"><a href="./privacy.html">Privacy</a><a href="./terms.html">Terms</a><a href="./cookies.html">Cookies</a><button type="button" data-cookie-settings>Cookie settings</button></span>
    </div>
    <p class="ftr__note">Product names, logos and brands belong to their respective manufacturers.</p>
  </div>
</footer>

<!-- floating actions -->
<div class="fab">
  <a class="fab__wa" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">{WA_SVG}</a>
  <button class="fab__top" type="button" data-top aria-label="Back to top">{ic('up')}</button>
  <button class="fab__chat" type="button" data-chat-toggle aria-label="Open Bin Suhail AI assistant" aria-expanded="false">
    <span class="fab__chat-ring"></span>{ic('spark')}<span class="fab__chat-label">Ask AI</span></button>
</div>

<!-- AI chat -->
<section class="chat" data-chat hidden aria-label="Bin Suhail AI assistant" role="dialog">
  <header class="chat__hdr">
    <span class="chat__avatar">{ic('spark')}</span>
    <div><h2>Bin Suhail AI</h2><p><span class="dot"></span>Online · product & service assistant</p></div>
    <button class="chat__x" type="button" data-chat-close aria-label="Close chat">{ic('close')}</button>
  </header>
  <div class="chat__log" data-chat-log aria-live="polite"></div>
  <div class="chat__chips" data-chat-chips>
    <button type="button">Recommend a money counter</button>
    <button type="button">Coin counting options</button>
    <button type="button">Book a service visit</button>
    <button type="button">Which brands do you represent?</button>
  </div>
  <form class="chat__form" data-chat-form>
    <label class="sr-only" for="chat-in">Message</label>
    <textarea id="chat-in" rows="1" placeholder="Ask about machines, service, pricing…" maxlength="1500" data-chat-input></textarea>
    <button type="submit" aria-label="Send">{ic('send')}</button>
  </form>
  <p class="chat__fine">AI answers may be imperfect — our team confirms all quotations. <a href="./privacy.html#ai">How chats are handled</a></p>
</section>

<!-- cookie banner (shown on every visit) -->
<div class="cookie glass" data-cookie hidden role="dialog" aria-labelledby="cookie-title" aria-live="polite">
  <span class="cookie__ic">{ic('cookie')}</span>
  <div class="cookie__txt"><h2 id="cookie-title">Your experience, refined</h2>
    <p>We use cookies to keep this site working, remember your preferences and improve our service. <a href="./cookies.html">Cookie policy</a></p></div>
  <div class="cookie__act"><button class="btn btn--maroon" type="button" data-cookie-accept>Accept all</button>
    <button class="cookie__ess" type="button" data-cookie-essential>Essential only</button></div>
</div>

<!-- command palette -->
<div class="palette" data-palette hidden>
  <div class="palette__backdrop" data-palette-close></div>
  <div class="palette__box glass" role="dialog" aria-modal="true" aria-label="Search">
    <label class="palette__in">{ic('search')}<span class="sr-only">Search</span><input type="search" placeholder="Search products, brands, pages…" data-palette-input autocomplete="off"><kbd>Esc</kbd></label>
    <ul class="palette__list" data-palette-list role="listbox"></ul>
    <p class="palette__foot"><button type="button" data-chat-open data-palette-close>{ic('spark')}Can't find it? Ask Bin Suhail AI</button></p>
  </div>
</div>

<!-- modal -->
<div class="modal" data-modal hidden>
  <div class="modal__backdrop" data-modal-close></div>
  <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal__bar"><h2 id="modal-title" data-modal-title>Video</h2>
      <button class="modal__x" type="button" aria-label="Close" data-modal-close>{ic('close')}</button></div>
    <div class="modal__body" data-modal-body></div>
  </div>
</div>
</body>
</html>
"""

def phero(eyebrow, title, lede, crumb, extra=""):
    return f"""<section class="phero">
  <canvas class="phero__shader" data-shader aria-hidden="true"></canvas>
  <div class="phero__stone" aria-hidden="true"></div>
  <div class="wrap phero__in">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><span>/</span><span>{crumb}</span></nav>
    <p class="eyebrow" data-reveal>{eyebrow}</p>
    <h1 class="phero__title" data-split>{title}</h1>
    <p class="phero__lede" data-reveal data-delay="150">{lede}</p>{extra}
  </div>
</section>
"""

def pcard(p, i=0):
    c = CAT[p["cat"]]
    pts = "".join(f"<li>{ic('check')}<span>{E(x)}</span></li>" for x in p["points"])
    name = p["brand"] + " " + p["model"]
    vid = f'<button class="iconbtn" type="button" data-video="{p["video"]}" data-title="{E(name)}" aria-label="Watch {E(name)} video">{ic("play")}</button>' if p["video"] else ""
    return f"""<article class="pcard spotlight" data-reveal data-delay="{(i%3)*70}" data-cat="{p['cat']}" data-id="{p['id']}" data-search="{E((name+' '+c['name']+' '+p['desc']).lower())}">
  <button class="pcard__stage" type="button" data-quick="{p['id']}" aria-label="Quick view {E(name)}">
    <img src="{img(p['id'])}" alt="{E(name)}" loading="lazy" width="600" height="600">
    {('<span class="pcard__badge">'+ic('play')+'Video</span>') if p['video'] else ''}
    <span class="pcard__view">{ic('eye')}Quick view</span>
  </button>
  <div class="pcard__body">
    <p class="pcard__meta"><span>{E(p['brand'])}</span><span>{E(c['name'])}</span></p>
    <h3 class="pcard__title">{E(p['model'])}</h3>
    <p class="pcard__desc">{E(p['desc'])}</p>
    <ul class="ticks">{pts}</ul>
    <div class="pcard__actions">
      <a class="btn btn--maroon btn--sm" href="./contact.html?product={E(name)}&type=quote">Get quote</a>
      <a class="btn btn--line btn--sm" href="./contact.html?product={E(name)}&type=demo">Book demo</a>
      {vid}
      <label class="cmp" title="Add to compare"><input type="checkbox" data-compare="{p['id']}"><span>{ic('compare')}</span><span class="sr-only">Compare {E(name)}</span></label>
    </div>
  </div>
</article>"""

def vcard(p, i=0):
    return f"""<button class="vcard spotlight" type="button" data-reveal data-delay="{(i%3)*70}" data-cat="{p['cat']}" data-video="{p['video']}" data-title="{E(p['brand']+' '+p['model'])}">
  <span class="vcard__media"><img src="./assets/video/{p['video']}.jpg" alt="" loading="lazy" width="640" height="360"><span class="vcard__play">{ic('play')}</span><span class="vcard__dur" data-dur="{p['video']}"></span></span>
  <span class="vcard__body"><span class="vcard__brand">{E(p['brand'])} · {E(CAT[p['cat']]['name'])}</span><span class="vcard__title">{E(VIDEO_TITLES[p['video']])}</span></span>
</button>"""

def auth_cards():
    return "".join(f"""<figure class="auth spotlight" data-reveal data-delay="{i*80}">
      <button type="button" class="auth__doc" data-lightbox="./assets/certs/{a['file']}.jpg" data-title="{E(a['brand'])}"><img src="./assets/certs/t/{a['file']}.webp" alt="Authorisation letter from {E(a['brand'])}" loading="lazy" width="600" height="840"><span class="auth__zoom">{ic('eye')}View letter</span></button>
      <figcaption><span class="auth__date">{E(a['date'])}</span><span class="auth__brand">{E(a['brand'])}</span><span class="auth__text">{E(a['text'])}</span></figcaption>
    </figure>""" for i, a in enumerate(AUTHORISATIONS))

def faq_list():
    return "".join(f"""<details class="faq"><summary>{E(q)}<span class="faq__plus" aria-hidden="true"></span></summary><p>{E(a)}</p></details>""" for q, a in FAQS)

# ------------------------------------------------------------------ HOME
def home():
    stage_imgs = "".join(f'<img class="stage__img{" is-on" if i==0 else ""}" src="{cut(s["id"])}" alt="{E(PBY[s["id"]]["brand"]+" "+PBY[s["id"]]["model"])}" width="800" height="800" data-stage-img="{i}"{"" if i==0 else " loading=lazy"}>' for i, s in enumerate(STAGE))
    stage_data = json.dumps([{"name": PBY[s["id"]]["brand"] + " " + PBY[s["id"]]["model"], "metric": s["metric"], "unit": s["unit"], "label": s["label"], "chips": s["chips"], "id": s["id"]} for s in STAGE])
    dots = "".join(f'<button type="button" aria-label="Show {E(PBY[s["id"]]["model"])}" data-stage-dot="{i}"{" aria-current=true" if i==0 else ""}></button>' for i, s in enumerate(STAGE))
    brands = "".join(f"<li>{E(b)}</li>" for b in BRANDS)
    bento_cls = ["bento--a", "bento--b", "bento--c", "bento--d", "bento--e"]
    bento_img = {"cash-counting": "ih-110", "cash-sorting": "ms-4200", "coin-counting": "c300", "note-binding": "c202n", "printers": "brother-l5510"}
    cats = "".join(f"""<a class="bento {bento_cls[i]} spotlight" href="./products.html#{c['id']}" data-reveal data-delay="{i*60}">
      <span class="bento__glow"></span>
      <span class="bento__top"><span class="bento__num">0{i+1}</span><span class="bento__count">{sum(1 for p in PRODUCTS if p['cat']==c['id'])} models</span></span>
      <img class="bento__img" src="{cut(bento_img[c['id']])}" alt="" loading="lazy" width="800" height="800">
      <span class="bento__name">{c['plural']}</span>
      <span class="bento__blurb">{c['blurb']}</span>
      <span class="bento__go">Explore {ic('arrow')}</span>
    </a>""" for i, c in enumerate(CATEGORIES))
    spot_ids = ["bps-c2-3", "ih-110", "xpecto", "c300"]
    spot = [PBY[s] for s in spot_ids]
    tabs = "".join(f'<button type="button" role="tab" aria-selected="{"true" if i==0 else "false"}" data-spot="{i}"><span>{E(p["brand"])}</span>{E(p["model"])}</button>' for i, p in enumerate(spot))
    panels = "".join(f"""<div class="spot__panel" data-spot-panel="{i}"{'' if i==0 else ' hidden'}>
        <div class="spot__media"><video muted loop playsinline preload="none" poster="./assets/video/{p['video']}.jpg" data-src="./assets/video/{p['video']}.mp4"></video>
          <span class="spot__live"><span class="dot"></span>Live demo</span>
          <button class="spot__full btn btn--glass btn--sm" type="button" data-video="{p['video']}" data-title="{E(p['brand']+' '+p['model'])}">{ic('play')}Watch with sound</button></div>
        <div class="spot__info">
          <p class="eyebrow">{E(p['brand'])} · {E(CAT[p['cat']]['name'])}</p>
          <h3>{E(p['model'])}</h3><p>{E(p['desc'])}</p>
          <ul class="ticks">{''.join(f"<li>{ic('check')}<span>{E(x)}</span></li>" for x in p['points'])}</ul>
          <div class="row-btns"><a class="btn btn--maroon" href="./contact.html?product={E(p['brand']+' '+p['model'])}&type=quote">Get a quote</a>
          <button class="btn btn--glass" type="button" data-quick="{p['id']}">Full details</button></div>
        </div></div>""" for i, p in enumerate(spot))
    ind = "".join(f"""<div class="ind spotlight" data-reveal data-delay="{(i%3)*70}"><span class="ind__ic">{ic(IND_ICONS[i])}</span><h3>{E(t)}</h3><p>{E(d)}</p></div>""" for i, (t, d) in enumerate(INDUSTRIES))
    svc = "".join(f"""<div class="svc spotlight" data-reveal data-delay="{i*70}"><span class="svc__ic">{ic(SVC_ICONS[i])}</span><h3>{E(t)}</h3><p>{E(d)}</p></div>""" for i, (t, d) in enumerate(SERVICES[:4]))
    steps = [("Consult", "Tell us your volumes, currencies and workflow."), ("Specify", "We recommend the right machine and configuration."),
             ("Deliver & install", "Our logistics and technical teams handle delivery and setup."), ("Maintain", "Monthly, preventive and breakdown service with reporting.")]
    st = "".join(f'<li data-reveal data-delay="{i*80}"><span class="steps__n">0{i+1}</span><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(steps))
    return head(f"{COMPANY} | Cash-Handling & Office Equipment in Dubai",
                "Bank-grade money counters, cash sorters, coin machines, binding machines and printers — supplied, installed and serviced across the UAE since 2005.", "index", "") + header("index") + f"""
<section class="hero">
  <canvas class="hero__shader" data-shader="hero" aria-hidden="true"></canvas>
  <div class="hero__stone" aria-hidden="true"></div>
  <div class="hero__grid-lines" aria-hidden="true"></div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="pill" data-reveal><span class="dot"></span>Est. 2005 · Dubai Silicon Oasis · UAE</p>
      <h1 class="hero__title" data-split>Cash handling, <span class="grad">engineered for trust.</span></h1>
      <p class="hero__company" data-reveal data-delay="250">{COMPANY}</p>
      <p class="hero__lede" data-reveal data-delay="320">Bank-grade money counters, cash sorters and coin machines from G+D, Hitachi, Cassida and more — specified, installed and serviced by our own Dubai team.</p>
      <div class="hero__actions" data-reveal data-delay="400">
        <a class="btn btn--maroon btn--lg" href="./products.html" data-magnetic>Explore the collection {ic('arrow')}</a>
        <button class="btn btn--glass btn--lg" type="button" data-chat-open>{ic('spark')}Ask Bin Suhail AI</button>
      </div>
      <dl class="hero__facts" data-reveal data-delay="480">
        <div><dt><span data-count="2005" data-nosep>2005</span></dt><dd>Operating since</dd></div>
        <div><dt><span data-count="{len(PRODUCTS)}">{len(PRODUCTS)}</span></dt><dd>Featured models</dd></div>
        <div><dt><span data-count="{len(BRANDS)}">{len(BRANDS)}</span></dt><dd>Brands supplied</dd></div>
        <div><dt><span data-count="24">24</span>h</dt><dd>Breakdown attendance</dd></div>
      </dl>
    </div>
    <div class="stage" data-stage data-tilt aria-label="Featured machines">
      <script type="application/json" data-stage-json>{stage_data}</script>
      <div class="stage__orb"></div>
      <div class="stage__ring stage__ring--1"></div><div class="stage__ring stage__ring--2"></div>
      <div class="stage__imgs">{stage_imgs}<span class="stage__scan"></span></div>
      <div class="stage__floor"></div>
      <div class="hud hud--a glass">
        <p class="hud__k"><span class="dot"></span><span data-stage-label>{STAGE[0]['label']}</span></p>
        <p class="hud__v"><span data-stage-metric>{STAGE[0]['metric']:,}</span></p>
        <p class="hud__u" data-stage-unit>{STAGE[0]['unit']}</p>
      </div>
      <div class="hud hud--b glass"><p class="hud__k">Detection</p><p class="hud__chips" data-stage-chips>{''.join(f'<span>{c}</span>' for c in STAGE[0]['chips'])}</p></div>
      <div class="hud hud--c glass"><p class="hud__name" data-stage-name>{E(PBY[STAGE[0]['id']]['brand']+' '+PBY[STAGE[0]['id']]['model'])}</p>
        <button type="button" class="hud__link" data-quick="{STAGE[0]['id']}" data-stage-quick>View machine {ic('arrow')}</button></div>
      <div class="stage__dots">{dots}</div>
    </div>
  </div>
  <a class="hero__scroll" href="#brands" aria-label="Scroll to content"><span></span></a>
</section>

<section class="brands" id="brands" aria-label="Brands we supply">
  <div class="brands__track"><ul>{brands}</ul><ul aria-hidden="true">{brands}</ul></div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">The collection</p><h2 class="sec__title" data-split>Equipment for every cash and document workflow.</h2></div>
      <p class="sec__lede" data-reveal>Specialised in office equipment for the banking and financial sector — from a single teller counter to a full cash centre.</p>
    </div>
    <div class="bentos">{cats}
      <a class="bento bento--f bento--more spotlight" href="./products.html#also" data-reveal data-delay="300">
        <span class="bento__glow"></span>
        <span class="bento__top"><span class="bento__num">06</span><span class="bento__count">On request</span></span>
        <span class="bento__name">Also supplied</span>
        <span class="bento__blurb">{', '.join(ALSO_SUPPLIED[:-1])} and {ALSO_SUPPLIED[-1]}.</span>
        <span class="bento__go">Ask our team {ic('arrow')}</span>
      </a>
    </div>
  </div>
</section>

<section class="sec sec--panel spot" aria-labelledby="spot-title">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">In motion</p><h2 class="sec__title" id="spot-title" data-split>See the machines at work.</h2></div>
      <div class="spot__tabs" role="tablist" aria-label="Featured products">{tabs}</div>
    </div>
    <div class="spot__stage" data-reveal>{panels}</div>
    <p class="spot__more"><a class="link" href="./videos.html">Open the video gallery — {len(VIDEO_PRODUCTS)} product films {ic('arrow')}</a></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head"><div><p class="eyebrow">Built for</p><h2 class="sec__title" data-split>Every cash desk, every sector.</h2></div>
      <p class="sec__lede" data-reveal>Machines selected for how your team actually handles cash and documents.</p></div>
    <div class="inds">{ind}</div>
  </div>
</section>

<section class="sec sec--stone">
  <div class="wrap split">
    <div class="split__media" data-reveal data-tilt>
      <img src="./assets/treasury-room.jpg" alt="A refined treasury room with a banknote counter on a marble counter" loading="lazy" width="1600" height="900">
      <span class="split__tag glass">{ic('pin')}Palace Tower · Dubai Silicon Oasis</span>
    </div>
    <div class="split__copy">
      <p class="eyebrow">Why Bin Suhail</p>
      <h2 class="sec__title" data-split>A different path — built on quality and service.</h2>
      <p data-reveal>Since 2005 we have created a different path in the industry with our own way of approaching quality and service. Our technical, sales and logistics teams work as one to specify the right machine, deliver it on time and keep it performing.</p>
      <ul class="pillars">
        <li data-reveal><span>{ic('wrench')}</span><div><h3>Technical team</h3><p>Skilled professionals in cutting-edge technologies, ensuring seamless operations.</p></div></li>
        <li data-reveal data-delay="80"><span>{ic('shield')}</span><div><h3>Sales team</h3><p>Understanding each client's needs and providing tailored solutions.</p></div></li>
        <li data-reveal data-delay="160"><span>{ic('truck')}</span><div><h3>Logistics team</h3><p>Timely delivery and supply-chain management with meticulous planning.</p></div></li>
      </ul>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head"><div><p class="eyebrow">Authorised partner</p><h2 class="sec__title" data-split>Appointed by manufacturers, in writing.</h2></div>
      <p class="sec__lede" data-reveal>Original letters of authorisation from manufacturers we represent in the UAE. Open any letter to read it in full.</p></div>
    <div class="auths">{auth_cards()}</div>
    <p class="center"><a class="link" href="./about.html#credentials">View all credentials {ic('arrow')}</a></p>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="sec__head"><div><p class="eyebrow">After-sales care</p><h2 class="sec__title" data-split>Service that keeps every machine counting.</h2></div>
      <a class="btn btn--glass" href="./services.html">All services {ic('arrow')}</a></div>
    <div class="svcs">{svc}</div>
    <ol class="steps">{st}</ol>
  </div>
</section>

<section class="sec">
  <div class="wrap aipromo glass spotlight" data-reveal>
    <canvas class="aipromo__shader" data-shader="soft" aria-hidden="true"></canvas>
    <div class="aipromo__copy">
      <p class="pill"><span class="dot"></span>New · AI assistant</p>
      <h2 class="sec__title">Not sure which machine fits? <span class="grad">Ask Bin Suhail AI.</span></h2>
      <p class="sec__lede">Describe your daily volume, currencies and workflow — get an instant recommendation from our catalogue, then a confirmed quotation from our team.</p>
    </div>
    <div class="aipromo__prompts">
      <button type="button" data-chat-ask="We count about 20,000 mixed AED and USD notes a day. Which machine do you recommend?">“20,000 mixed AED/USD notes a day — which machine?”</button>
      <button type="button" data-chat-ask="What is the difference between a money counter and a cash sorter?">“Money counter vs. cash sorter?”</button>
      <button type="button" data-chat-ask="I need a coin counter for a supermarket. What are my options?">“Coin counter for a supermarket?”</button>
      <button type="button" data-chat-ask="How do I book a breakdown or service visit?">“How do I book a service visit?”</button>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap faqwrap">
    <div><p class="eyebrow">Questions</p><h2 class="sec__title" data-split>Frequently asked.</h2>
      <p class="sec__lede">Can't find your answer? Call <a class="link" href="{tel(PHONE_1)}">{PHONE_1}</a> or <button class="link" type="button" data-chat-open>ask our AI assistant</button>.</p></div>
    <div class="faqs" data-reveal>{faq_list()}</div>
  </div>
</section>
""" + footer()

# ------------------------------------------------------------------ PRODUCTS
def products():
    chips = f'<button type="button" class="chip" aria-pressed="true" data-filter="all">All <span>{len(PRODUCTS)}</span></button>' + "".join(
        f'<button type="button" class="chip" aria-pressed="false" data-filter="{c["id"]}">{c["name"]} <span>{sum(1 for p in PRODUCTS if p["cat"]==c["id"])}</span></button>' for c in CATEGORIES)
    groups = ""
    for c in CATEGORIES:
        items = [p for p in PRODUCTS if p["cat"] == c["id"]]
        groups += f"""<section class="pgroup" id="{c['id']}" data-group="{c['id']}">
      <div class="pgroup__head"><h2>{c['plural']}</h2><p>{c['blurb']}</p></div>
      <div class="pgrid">{''.join(pcard(p, i) for i, p in enumerate(items))}</div></section>"""
    also = "".join(f'<li><a href="./contact.html?product={E(a)}&type=quote">{E(a)} {ic("arrow")}</a></li>' for a in ALSO_SUPPLIED)
    return head(f"Products | {COMPANY}", "Money counting, cash sorting, coin counting, note binding and bundling machines and printers from G+D, Hitachi, Cassida, Yuting, Ribao, Chihua, BCASH, Brother and TROY.", "products", "products.html") + header("products") + phero(
        "Product collection", 'Machines trusted <span class="grad">on bank counters.</span>',
        f"{len(PRODUCTS)} featured models across {len(CATEGORIES)} categories — compare, watch and request a quote or demo.", "Products") + f"""
<section class="sec sec--tight">
  <div class="wrap">
    <div class="toolbar glass" data-filterbar>
      <div class="chips" role="group" aria-label="Filter by category">{chips}</div>
      <label class="search">{ic('search')}<span class="sr-only">Search products</span><input type="search" placeholder="Search brand or model" data-search-input></label>
    </div>
    <p class="empty" data-empty hidden>No products match that search. <button class="link" type="button" data-chat-open>Ask our AI assistant</button> — we supply more than is listed here.</p>
    {groups}
    <section class="also glass" id="also">
      <div><p class="eyebrow">Also supplied</p><h2 class="sec__title">More office and banking equipment.</h2>
      <p class="sec__lede">Available on request — tell us the specification and we will propose the right model.</p></div>
      <ul class="also__list">{also}</ul>
    </section>
  </div>
</section>
<div class="tray glass" data-tray hidden>
  <div class="tray__items" data-tray-items></div>
  <div class="tray__act"><span data-tray-count>0 / 3</span><button class="btn btn--line btn--sm" type="button" data-tray-clear>Clear</button><button class="btn btn--maroon btn--sm" type="button" data-tray-go>Compare</button></div>
</div>
""" + footer()

# ------------------------------------------------------------------ VIDEOS
def videos():
    chips = f'<button type="button" class="chip" aria-pressed="true" data-filter="all">All <span>{len(VIDEO_PRODUCTS)}</span></button>' + "".join(
        f'<button type="button" class="chip" aria-pressed="false" data-filter="{c["id"]}">{c["name"]} <span>{sum(1 for p in VIDEO_PRODUCTS if p["cat"]==c["id"])}</span></button>' for c in CATEGORIES if any(p["cat"]==c["id"] for p in VIDEO_PRODUCTS))
    return head(f"Video gallery | {COMPANY}", "Product films of the money counting, cash sorting, coin counting and binding machines supplied by Bin Suhail Office Equipment Trading LLC.", "videos", "videos.html") + header("videos") + phero(
        "Video gallery", 'Watch every machine <span class="grad">in action.</span>', f"{len(VIDEO_PRODUCTS)} manufacturer product films — operation, features and daily maintenance.", "Videos") + f"""
<section class="sec sec--tight">
  <div class="wrap">
    <button class="reel spotlight" type="button" data-video="showreel" data-title="Bin Suhail product showreel" data-reveal>
      <video muted loop playsinline autoplay preload="metadata" poster="./assets/video/showreel-poster.jpg" aria-hidden="true"><source src="./assets/video/showreel.mp4" type="video/mp4"></video>
      <span class="reel__shade"></span>
      <span class="reel__copy"><span class="pill"><span class="dot"></span>Showreel</span><span class="reel__title">The Bin Suhail collection in motion</span><span class="btn btn--maroon">{ic('play')}Play showreel</span></span>
    </button>
    <div class="toolbar glass" data-filterbar><div class="chips" role="group" aria-label="Filter videos">{chips}</div></div>
    <div class="vgrid">{''.join(vcard(p, i) for i, p in enumerate(VIDEO_PRODUCTS))}</div>
  </div>
</section>
""" + footer()

# ------------------------------------------------------------------ SERVICES
def services():
    svc = "".join(f"""<article class="svc spotlight" data-reveal data-delay="{(i%3)*70}"><span class="svc__n">0{i+1}</span><span class="svc__ic">{ic(SVC_ICONS[i])}</span><h3>{E(t)}</h3><p>{E(d)}</p></article>""" for i, (t, d) in enumerate(SERVICES))
    steps = [("Consult", "Tell us your volumes, currencies and workflow."), ("Specify", "We recommend the right machine and configuration."),
             ("Deliver & install", "Our logistics and technical teams handle delivery and setup."), ("Maintain", "Monthly, preventive and breakdown service with detailed reporting.")]
    st = "".join(f'<li data-reveal data-delay="{i*80}"><span class="steps__n">0{i+1}</span><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(steps))
    return head(f"Services | {COMPANY}", "Monthly service, breakdown calls attended within 24 hours, preventive maintenance, detailed reporting, IT expert services and live support.", "services", "services.html") + header("services") + phero(
        "Services", 'Care that protects <span class="grad">every count.</span>', "Expert maintenance, preventive care and rapid repairs that optimise performance and minimise downtime.", "Services",
        f'<div class="hero__actions" data-reveal data-delay="250"><a class="btn btn--maroon btn--lg" href="./contact.html?type=service" data-magnetic>Book a service visit {ic("arrow")}</a><a class="btn btn--glass btn--lg" href="{tel(PHONE_1)}">{ic("phone")}{PHONE_1}</a></div>') + f"""
<section class="sec"><div class="wrap"><div class="svcs svcs--3">{svc}</div></div></section>
<section class="sec sec--panel"><div class="wrap">
  <div class="sec__head"><div><p class="eyebrow">How we work</p><h2 class="sec__title" data-split>From first call to long-term care.</h2></div></div>
  <ol class="steps">{st}</ol></div></section>
<section class="sec sec--stone"><div class="wrap split split--rev">
  <div class="split__media" data-reveal data-tilt><video muted loop playsinline autoplay preload="metadata" poster="./assets/video/9900r.jpg" aria-hidden="true"><source src="./assets/video/9900r.mp4#t=100" type="video/mp4"></video>
    <span class="split__tag glass"><span class="dot"></span>Breakdown support</span></div>
  <div class="split__copy"><p class="eyebrow">Breakdown support</p>
    <h2 class="sec__title" data-split>Breakdown calls attended within 24 hours.</h2>
    <p data-reveal>Our dedicated support team responds promptly to breakdowns and complaints — immediate troubleshooting and repair of critical systems, from hardware faults to user-reported problems.</p>
    <div class="row-btns" data-reveal><a class="btn btn--maroon" href="./contact.html?type=service">Book a service visit</a><a class="btn btn--glass" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">{WA_SVG}WhatsApp us</a></div>
  </div></div></section>
""" + footer()

# ------------------------------------------------------------------ ABOUT
def about():
    train = "".join(f"""<button type="button" class="cert spotlight" data-reveal data-delay="{(i%4)*60}" data-lightbox="./assets/certs/{f}.jpg" data-title="{E(t)}"><img src="./assets/certs/t/{f}.webp" alt="{E(t)}" loading="lazy" width="400" height="560"><span>{E(t)}</span></button>""" for i, (f, t) in enumerate(TRAINING))
    blocks = [
        ("About us", COMPANY, "A reputable supplier known for high-quality office solutions tailored to diverse business needs — a comprehensive range of office equipment and services, including state-of-the-art printers, scanners, copiers and multifunction devices from leading brands, with efficient document-management solutions and reliable technical support."),
        ("Our mission", "Inspiring growth through partnership.", "We forge collaborative relationships that amplify our capabilities and expand our reach. By leveraging synergies with like-minded organisations, we enhance innovation, unlock new markets and deliver greater value to our stakeholders."),
        ("Our vision", "Lasting value. A legacy of excellence.", "Through unwavering commitment to quality, innovation and sustainability, we aim to inspire trust, exceed expectations and positively impact our stakeholders and communities for generations to come."),
    ]
    bl = "".join(f"""<div class="mv spotlight" data-reveal data-delay="{i*80}"><p class="eyebrow">{a}</p><h2>{b}</h2><p>{c}</p></div>""" for i, (a, b, c) in enumerate(blocks))
    timeline = [("2005", "Incorporated in Dubai as an office equipment trading company."), ("2018", "Appointed UAE agent by Tay-Chian Technology Co., Ltd (Taiwan)."),
                ("2020", "Confirmed sole UAE distributor of BCASH Electronics currency-handling machines."), ("Today", f"Supplying and servicing {len(PRODUCTS)} featured models from {len(BRANDS)} brands from Dubai Silicon Oasis.")]
    tl = "".join(f'<li data-reveal data-delay="{i*80}"><span class="tl__y">{y}</span><p>{t}</p></li>' for i, (y, t) in enumerate(timeline))
    return head(f"About | {COMPANY}", "Operating since 2005 in Dubai, Bin Suhail Office Equipment Trading LLC specialises in office equipment for the banking and financial sector.", "about", "about.html") + header("about") + phero(
        "Since 2005", 'A Dubai company built on <span class="grad">quality and service.</span>', f"{COMPANY} has operated since 2005, incorporated in Dubai, UAE — specialised in office equipment for the banking and financial sector.", "About") + f"""
<section class="sec"><div class="wrap mvs">{bl}</div></section>
<section class="sec sec--panel"><div class="wrap">
  <div class="sec__head"><div><p class="eyebrow">Milestones</p><h2 class="sec__title" data-split>Our journey.</h2></div></div>
  <ol class="tl">{tl}</ol></div></section>
<section class="sec sec--stone"><div class="wrap split">
  <div class="split__media" data-reveal data-tilt><img src="./assets/treasury-room.jpg" alt="Treasury room with banknote counter on a marble counter" loading="lazy" width="1600" height="900"></div>
  <div class="split__copy"><p class="eyebrow">Our team</p><h2 class="sec__title" data-split>Three teams. One standard.</h2>
    <ul class="pillars">
      <li data-reveal><span>{ic('wrench')}</span><div><h3>Technical team</h3><p>Skilled professionals adept in cutting-edge technologies, dedicated to innovative solutions and seamless operations.</p></div></li>
      <li data-reveal data-delay="80"><span>{ic('shield')}</span><div><h3>Sales team</h3><p>Building client relationships and delivering exceptional service — committed to understanding needs and providing tailored solutions.</p></div></li>
      <li data-reveal data-delay="160"><span>{ic('truck')}</span><div><h3>Logistics team</h3><p>Efficient and detail-oriented, specialising in timely delivery and supply-chain management.</p></div></li>
    </ul></div></div></section>
<section class="sec" id="credentials"><div class="wrap">
  <div class="sec__head"><div><p class="eyebrow">Credentials</p><h2 class="sec__title" data-split>Manufacturer authorisations.</h2></div>
    <p class="sec__lede" data-reveal>Letters appointing {COMPANY} as distributor or agent in the UAE.</p></div>
  <div class="auths">{auth_cards()}</div>
  <div class="sec__head sec__head--sub"><div><h2 class="sec__title sec__title--sm" data-reveal>Manufacturer technical training records.</h2></div>
    <p class="sec__lede" data-reveal>Technical training certificates from Glory, Neopost, HART and Fuji System Machines, as published on our original website.</p></div>
  <div class="certs">{train}</div></div></section>
""" + footer()

# ------------------------------------------------------------------ CONTACT
def contact():
    opts = "".join(f"<option>{E(c['plural'])}</option>" for c in CATEGORIES) + "<option>Service or maintenance</option><option>Other equipment</option>"
    prods = "".join(f'<option value="{E(p["brand"]+" "+p["model"])}"></option>' for p in PRODUCTS)
    return head(f"Contact & quote | {COMPANY}", "Request a quote, product demo or service visit from Bin Suhail Office Equipment Trading LLC, Palace Tower, Dubai Silicon Oasis.", "contact", "contact.html") + header("contact") + phero(
        "Contact", "Let's specify <span class=\"grad\">the right machine.</span>", "Request a quotation, a live product demo or a service visit — our team replies with a recommendation.", "Contact") + f"""
<section class="sec sec--tight"><div class="wrap contact">
  <form class="form glass" novalidate data-form>
    <fieldset class="seg" role="radiogroup" aria-label="Request type">
      <label><input type="radio" name="type" value="quote" checked><span>{ic('doc')}Quotation</span></label>
      <label><input type="radio" name="type" value="demo"><span>{ic('eye')}Product demo</span></label>
      <label><input type="radio" name="type" value="service"><span>{ic('wrench')}Service visit</span></label>
    </fieldset>
    <div class="form__row"><label>Full name *<input name="name" required autocomplete="name"></label><label>Company<input name="company" autocomplete="organization"></label></div>
    <div class="form__row"><label>Email *<input name="email" type="email" required autocomplete="email"></label><label>Phone *<input name="phone" type="tel" required autocomplete="tel" placeholder="+971"></label></div>
    <div class="form__row"><label>Category<select name="category"><option value="">Choose a category</option>{opts}</select></label>
      <label>Product of interest<input name="product" list="plist" placeholder="e.g. Hitachi iH-110"><datalist id="plist">{prods}</datalist></label></div>
    <div class="form__row form__row--1"><label>Quantity &amp; requirements<textarea name="message" rows="5" placeholder="Number of units, currencies, branch locations, timeline…"></textarea></label></div>
    <label class="consent"><input type="checkbox" name="consent" required><span>I agree that Bin Suhail may contact me about this request, as described in the <a href="./privacy.html">privacy policy</a>. *</span></label>
    <p class="form__err" data-form-err hidden role="alert">Please complete your name, a valid email and phone number, and tick the consent box.</p>
    <div class="row-btns"><button class="btn btn--maroon btn--lg" type="submit" data-magnetic>Send request {ic('arrow')}</button>
      <a class="btn btn--glass btn--lg" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener" data-wa-form>{WA_SVG}Send on WhatsApp</a></div>
    <p class="form__note">Submitting opens your email app with your request addressed to {EMAIL}.</p>
    <div class="form__done" data-form-done hidden role="status"><h3>Your request is ready.</h3>
      <p>If your email app didn't open, <a class="link" data-mailto href="mailto:{EMAIL}">click here to send it</a>, or call <a class="link" href="{tel(PHONE_1)}">{PHONE_1}</a>.</p></div>
  </form>
  <aside class="cards">
    <a class="ccard spotlight" href="{tel(PHONE_1)}"><span>{ic('phone')}</span><div><h3>Call</h3><p>{PHONE_1}<br>{PHONE_2}</p></div></a>
    <a class="ccard spotlight" href="mailto:{EMAIL}"><span>{ic('mail')}</span><div><h3>Email</h3><p>{EMAIL}</p></div></a>
    <a class="ccard spotlight" href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener"><span>{WA_SVG}</span><div><h3>WhatsApp</h3><p>Chat with our sales team</p></div></a>
    <a class="ccard spotlight" href="https://www.google.com/maps/search/?api=1&query=Palace+Tower+Dubai+Silicon+Oasis" target="_blank" rel="noopener"><span>{ic('pin')}</span><div><h3>Visit</h3><p>{'<br>'.join(ADDRESS_LINES)}</p></div></a>
    <div class="map"><iframe title="Map of Palace Tower, Dubai Silicon Oasis" src="https://www.google.com/maps?q=Palace+Tower+Dubai+Silicon+Oasis&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </aside></div></section>
<section class="sec"><div class="wrap faqwrap">
  <div><p class="eyebrow">Questions</p><h2 class="sec__title">Frequently asked.</h2></div><div class="faqs">{faq_list()}</div></div></section>
""" + footer()

# ------------------------------------------------------------------ LEGAL
def legal(page, title, crumb, sections):
    body = "".join(f'<section id="{sid}"><h2>{E(h)}</h2>{c}</section>' for sid, h, c in sections)
    return head(f"{title} | {COMPANY}", f"{title} for the website of {COMPANY}.", page, page + ".html") + header(page) + phero(
        "Legal", title, "Last updated: 11 October 2026", crumb) + f"""
<section class="sec sec--tight"><div class="wrap legal glass">{body}
<p class="legal__contact">Questions? Contact {COMPANY}, {', '.join(ADDRESS_LINES)} · <a href="mailto:{EMAIL}">{EMAIL}</a> · <a href="{tel(PHONE_1)}">{PHONE_1}</a></p></div></section>
""" + footer()

def privacy():
    return legal("privacy", "Privacy policy", "Privacy", [
        ("who", "Who we are", f"<p>This website is operated by {COMPANY} (“we”, “us”), {', '.join(ADDRESS_LINES)}. We are the controller of personal data collected through this website.</p>"),
        ("collect", "What we collect", "<ul><li><strong>Enquiry details</strong> you choose to send — name, company, email, phone, product interest and message. The form prepares an email from your own email app; we receive it only when you send it.</li><li><strong>AI assistant messages</strong> you type into the chat.</li><li><strong>Technical data</strong> such as browser type and pages visited, used to keep the site secure and working.</li></ul>"),
        ("ai", "AI assistant", "<p>Messages you send to Bin Suhail AI are processed by a third-party AI model provider to generate replies. We do not use chat messages for advertising. Please do not share sensitive personal or financial information in the chat. AI replies are informational; quotations are confirmed only by our team.</p>"),
        ("use", "How we use it", "<p>To reply to enquiries, prepare quotations, arrange demos and service visits, provide support, and improve our website and services. Our lawful bases are your consent, steps prior to a contract, and our legitimate interests in running our business.</p>"),
        ("share", "Sharing", "<p>We do not sell personal data. We share it only with service providers that help us run this website and the AI assistant, with manufacturers where needed to fulfil your request, or where required by UAE law.</p>"),
        ("rights", "Your rights", "<p>Under the UAE Personal Data Protection Law (Federal Decree-Law No. 45 of 2021) and, where applicable, other privacy laws, you may request access to, correction or deletion of your personal data, or object to its processing. Email us to make a request.</p>"),
        ("retention", "Retention & security", "<p>We keep enquiry data for as long as needed to handle your request and our business records, and protect it with reasonable technical and organisational measures.</p>"),
    ])

def terms():
    return legal("terms", "Terms of use", "Terms", [
        ("use", "Use of this website", "<p>This website provides information about the products and services of " + COMPANY + ". By using it you agree to these terms.</p>"),
        ("info", "Product information", "<p>Product descriptions, specifications, images and videos are provided by or based on manufacturer material and may change without notice. Prices, availability, delivery and warranty are confirmed only in a written quotation from our team.</p>"),
        ("ai", "AI assistant", "<p>The AI assistant gives automated, informational answers that may be incomplete or inaccurate. It does not make offers or commitments on our behalf.</p>"),
        ("ip", "Trademarks", "<p>Manufacturer names, logos and product names belong to their respective owners and are used to identify the products we supply.</p>"),
        ("law", "Governing law", "<p>These terms are governed by the laws of the Emirate of Dubai and the federal laws of the United Arab Emirates.</p>"),
    ])

def cookies_page():
    return legal("cookies", "Cookie policy", "Cookies", [
        ("what", "What cookies are", "<p>Cookies and similar technologies are small files stored by your browser that help a website work and remember your choices.</p>"),
        ("ours", "Cookies we use", "<ul><li><strong>Essential</strong> — required for security, navigation, the AI assistant session and remembering your cookie choice for this visit.</li><li><strong>Preferences & performance</strong> — used only if you choose “Accept all”, to remember preferences and understand how the site is used so we can improve it.</li></ul>"),
        ("choice", "Your choice", "<p>We ask for your choice each time you visit. Select “Accept all” to allow all cookies, or “Essential only” to allow just the cookies needed to run the site. You can change your choice any time using “Cookie settings” in the footer.</p>"),
    ])

def notfound():
    return head(f"Page not found | {COMPANY}", "Page not found.", "404", "404.html") + header("404") + phero(
        "Error 404", 'This page has <span class="grad">moved or never existed.</span>', "Try the product collection, search the site, or ask our AI assistant.", "Not found",
        f'<div class="hero__actions" data-reveal data-delay="250"><a class="btn btn--maroon btn--lg" href="./products.html">Browse products {ic("arrow")}</a><button class="btn btn--glass btn--lg" type="button" data-palette-open>{ic("search")}Search the site</button></div>') + footer()

def redirect(to):
    return f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./{to}"><link rel="canonical" href="./{to}"><title>Redirecting…</title><a href="./{to}">Continue</a>'

PAGES = {"index.html": home, "products.html": products, "videos.html": videos, "services.html": services, "about.html": about,
         "contact.html": contact, "privacy.html": privacy, "terms.html": terms, "cookies.html": cookies_page, "404.html": notfound}
for name, fn in PAGES.items():
    open(os.path.join(ROOT, name), "w").write(fn()); print("built", name)
for old, to in {"quote.html": "contact.html", "catalogue.html": "products.html", "solutions.html": "products.html"}.items():
    open(os.path.join(ROOT, old), "w").write(redirect(to))
open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
open(os.path.join(ROOT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    "".join(f"<url><loc>{SITE}/{'' if n=='index.html' else n}</loc><lastmod>2026-10-11</lastmod></url>" for n in PAGES if n != "404.html") + "</urlset>\n")
open(os.path.join(ROOT, "assets/favicon.svg"), "w").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#0c1a3a"/>'
    '<path d="M7 31.5C10.5 16 23.5 8 40.5 11" fill="none" stroke="#d2385f" stroke-width="3.2" stroke-linecap="round"/>'
    '<text x="24" y="33" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="16" fill="#f4f6fb">BS</text></svg>')
