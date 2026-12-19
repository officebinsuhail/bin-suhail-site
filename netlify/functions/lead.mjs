/* Bin Suhail — quote/contact form → Bitrix24 CRM.
   The site is static, so this function is the only place the Bitrix24 secret
   lives. Configure in Netlify → Site configuration → Environment variables:
     BITRIX24_WEBHOOK_URL   inbound webhook, e.g.
                            https://b24-syo4lj.bitrix24.ae/rest/1/xxxxxxxxxxxx/
                            (Bitrix24 → Developer resources → Other → Inbound webhook,
                             scope: CRM. Copy the URL ending in a slash.)
   Optional:
     BITRIX24_SOURCE_ID             default "WEB"
     BITRIX24_ASSIGNED_BY_ID        default unset (portal default)
     BITRIX24_DEFAULT_COUNTRY_CODE  default "971" (UAE) for local 0xxxxxxxxx numbers
     LEAD_ALLOWED_ORIGINS           extra comma-separated origins, e.g. the Netlify domain

   If the webhook is not configured the function answers 503, and form.js falls
   back to the existing email relay so no enquiry is ever lost. */

const DEFAULT_ORIGINS = [
  "https://officebinsuhail.github.io",
  "https://binsuhail.ae",
  "https://www.binsuhail.ae"
];

const LIMIT = 20;
const WINDOW = 3600 * 1000;
const hits = new Map();

const json = (body, status = 200, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...cors(origin)
    }
  });

function allowedOrigins() {
  const extra = (process.env.LEAD_ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set([...DEFAULT_ORIGINS, ...extra]);
}

/* Browsers on GitHub Pages call this function cross-origin, so the origin has to
   be echoed back. Unknown origins get no CORS headers and the browser blocks the
   response; the request itself is still validated and rate limited. */
function cors(origin) {
  if (!origin) return {};
  if (!allowedOrigins().has(origin)) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, accept",
    "access-control-max-age": "86400",
    vary: "origin"
  };
}

function webhook() {
  const raw = (process.env.BITRIX24_WEBHOOK_URL || "").trim();
  if (!raw) return null;
  const base = raw.replace(/\/+$/, "");
  /* Accept a pasted method URL too (…/crm.lead.add.json) and normalise it. */
  return base.replace(/\/crm\/lead\/add(\.json)?$/i, "");
}

function digits(value) {
  return String(value || "").replace(/[^\d+]/g, "");
}

function phone(value) {
  let d = digits(value).replace(/^\+/, "");
  if (!d) return "";
  const cc = (process.env.BITRIX24_DEFAULT_COUNTRY_CODE || "971").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = cc + d.replace(/^0+/, "");
  return "+" + d;
}

function splitName(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return { name: parts[0] || "", last: "" };
  return { name: parts.slice(0, -1).join(" "), last: parts[parts.length - 1] };
}

function clip(value, max) {
  return String(value || "").trim().slice(0, max);
}

async function payload(request) {
  const type = (request.headers.get("content-type") || "").toLowerCase();
  if (type.includes("application/json")) return (await request.json()) || {};
  if (type.includes("form")) {
    const fd = await request.formData();
    return Object.fromEntries([...fd.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  }
  const text = await request.text();
  return text ? Object.fromEntries(new URLSearchParams(text)) : {};
}

function utmOf(data) {
  const src = data.utm && typeof data.utm === "object" ? data.utm : {};
  const keys = ["source", "medium", "campaign", "content", "term"];
  const out = {};
  for (const k of keys) {
    const v = clip(src[k] || data["utm_" + k], 250);
    if (v) out["UTM_" + k.toUpperCase()] = v;
  }
  return out;
}

export default async (request, context) => {
  const origin = request.headers.get("origin") || "";
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (request.method !== "POST") return json({ success: false, error: "method" }, 405, origin);

  const hook = webhook();
  if (!hook) {
    console.error("lead: BITRIX24_WEBHOOK_URL is not set");
    return json({ success: false, error: "not_configured" }, 503, origin);
  }

  const ip = context.ip || request.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  const q = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (q.length >= LIMIT) return json({ success: false, error: "rate_limited" }, 429, origin);
  q.push(now);
  hits.set(ip, q);

  let data;
  try {
    data = await payload(request);
  } catch {
    return json({ success: false, error: "bad_payload" }, 400, origin);
  }

  /* Honeypot: the browser hides this field; humans leave it empty. */
  if (clip(data.company_website || data.website, 200)) return json({ success: true, skipped: true }, 200, origin);

  const email = clip(data.email, 254);
  const phoneRaw = clip(data.phone, 40);
  if (!clip(data.name, 200) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phoneRaw.replace(/\D/g, "").length < 7) {
    return json({ success: false, error: "invalid" }, 422, origin);
  }

  const label = clip(data.label || data.type || "Quotation request", 80);
  const product = clip(data.product, 200);
  const company = clip(data.company, 250);
  const { name, last } = splitName(data.name);
  const title = [label, product, company || name].filter(Boolean).join(" — ").slice(0, 255);

  const comments = [
    clip(data.message, 4000),
    data.configuration ? "\n— Configuration —\n" + clip(data.configuration, 2000) : "",
    data.category ? "\nCategory: " + clip(data.category, 200) : "",
    data.page ? "\nSubmitted from: " + clip(data.page, 500) : "",
    data.referrer ? "\nReferrer: " + clip(data.referrer, 500) : "",
    "\nConsent: " + (data.consent === false || data.consent === "false" ? "not given" : "given")
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 60000);

  const fields = {
    TITLE: title,
    NAME: name,
    LAST_NAME: last,
    EMAIL: [{ VALUE: email, VALUE_TYPE: "WORK" }],
    PHONE: phoneRaw ? [{ VALUE: phone(phoneRaw), VALUE_TYPE: "WORK" }] : [],
    COMPANY_TITLE: company,
    SOURCE_ID: process.env.BITRIX24_SOURCE_ID || "WEB",
    SOURCE_DESCRIPTION: clip(data.page, 500),
    COMMENTS: comments,
    OPENED: "Y",
    ...utmOf(data)
  };
  if (process.env.BITRIX24_ASSIGNED_BY_ID) fields.ASSIGNED_BY_ID = Number(process.env.BITRIX24_ASSIGNED_BY_ID) || undefined;
  for (const k of Object.keys(fields)) {
    const empty = fields[k] === undefined || fields[k] === "" || (Array.isArray(fields[k]) && !fields[k].length);
    if (empty) delete fields[k];
  }

  try {
    const r = await fetch(`${hook}/crm/lead.add.json`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ fields, params: { REGISTER_SONET_EVENT: "Y" } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error || !j.result) {
      console.error("lead: bitrix24 rejected", r.status, clip(j.error_description || j.error, 200));
      return json({ success: false, error: "crm" }, 502, origin);
    }
    return json({ success: true, id: j.result }, 200, origin);
  } catch (e) {
    console.error("lead: bitrix24 request failed", String(e).slice(0, 160));
    return json({ success: false, error: "crm" }, 502, origin);
  }
};

export const config = { path: "/api/lead" };
