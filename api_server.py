#!/usr/bin/env python3
"""AI assistant backend for Bin Suhail Office Equipment Trading LLC (port 8000)."""
import os, sys, time, re, json, asyncio, urllib.request
from collections import defaultdict, deque
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import (COMPANY, PHONE_1, PHONE_2, EMAIL, ADDRESS_LINES, CATEGORIES, PRODUCTS,
                  ALSO_SUPPLIED, SERVICES, FAQS, AUTHORISATIONS)

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

CAT = {c["id"]: c["plural"] for c in CATEGORIES}
catalog = "\n".join(
    f"- id={p['id']} | {p['brand']} {p['model']} | {CAT[p['cat']]} | {p['desc']} | " + "; ".join(p["points"]) +
    (" | has product video" if p["video"] else "")
    for p in PRODUCTS)
services = "\n".join(f"- {t}: {d}" for t, d in SERVICES)
faqs = "\n".join(f"Q: {q}\nA: {a}" for q, a in FAQS)
auths = "\n".join(f"- {a['brand']} ({a['date']}): {a['text']}" for a in AUTHORISATIONS)

SYSTEM = f"""You are "Bin Suhail AI", the virtual sales and support assistant on the website of {COMPANY}, Dubai, UAE.

FACTS (only use these; never invent prices, stock levels, delivery dates, discounts, clients, certifications, warranties, popularity, best-seller status, rankings or customer counts; never call a product "most popular", "best-selling" or "flagship"):
- Legal name: {COMPANY}. Operating since 2005, incorporated in Dubai, UAE. Specialised in office equipment for the banking and financial sector.
- Address: {', '.join(ADDRESS_LINES)}
- Phone: {PHONE_1}. Email: {EMAIL}
- Teams: technical, sales and logistics.

PRODUCT CATALOGUE:
{catalog}
Also supplied on request: {', '.join(ALSO_SUPPLIED)}.

SERVICES:
{services}

MANUFACTURER AUTHORISATIONS:
{auths}

FAQ:
{faqs}

HOW TO ANSWER:
- Be warm, concise and professional. Max ~110 words. Use short paragraphs or up to 4 bullets.
- When recommending products, ask about volume, currencies, counterfeit detection and pockets if unclear, then recommend 1-3 models from the catalogue.
- Mention a product with the exact token [[product:ID]] (e.g. [[product:ih-110]]) so the website shows a product card. Use only ids from the catalogue.
- For prices, availability, demos or service bookings: say the team will confirm a quotation, and invite them to use [[action:quote]] or call {PHONE_1}.
- If asked something unrelated to the business, politely steer back.
- Reply in the same language the visitor uses (English or Arabic, etc.)."""

# ---------------------------------------------------------------------------
# Free-first LLM providers. Set ONE key and the assistant works; no paid
# provider is required. Providers are tried in the order below.
#   GEMINI_API_KEY     https://aistudio.google.com      free tier (recommended)
#   GROQ_API_KEY       https://console.groq.com         free tier
#   OPENROUTER_API_KEY https://openrouter.ai            use a ":free" model
# Optional: GEMINI_MODEL, GROQ_MODEL, OPENROUTER_MODEL, AI_TIMEOUT
# ---------------------------------------------------------------------------
TIMEOUT = float(os.environ.get("AI_TIMEOUT", "25"))


def _post(url, payload, headers=None):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", **(headers or {})})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return json.loads(r.read().decode())


def _openai_msgs(msgs):
    return [{"role": "system", "content": SYSTEM}] + [{"role": m["role"], "content": m["content"]} for m in msgs]


def _gemini(msgs):
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY", "")
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
    body = {
        "system_instruction": {"parts": [{"text": SYSTEM}]},
        "contents": [{"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
                     for m in msgs],
        "generationConfig": {"maxOutputTokens": 400, "temperature": 0.4},
    }
    j = _post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}", body)
    return "".join(p.get("text", "") for p in j["candidates"][0]["content"]["parts"]).strip()


def _groq(msgs):
    j = _post("https://api.groq.com/openai/v1/chat/completions",
              {"model": os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile"),
               "messages": _openai_msgs(msgs), "max_tokens": 400, "temperature": 0.4},
              {"Authorization": "Bearer " + os.environ["GROQ_API_KEY"]})
    return j["choices"][0]["message"]["content"].strip()


def _openrouter(msgs):
    j = _post("https://openrouter.ai/api/v1/chat/completions",
              {"model": os.environ.get("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free"),
               "messages": _openai_msgs(msgs), "max_tokens": 400, "temperature": 0.4},
              {"Authorization": "Bearer " + os.environ["OPENROUTER_API_KEY"],
               "HTTP-Referer": "https://officebinsuhail.github.io/bin-suhail-site", "X-Title": "Bin Suhail AI"})
    return j["choices"][0]["message"]["content"].strip()


PROVIDERS = [p for p in (
    ("gemini", _gemini, bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))),
    ("groq", _groq, bool(os.environ.get("GROQ_API_KEY"))),
    ("openrouter", _openrouter, bool(os.environ.get("OPENROUTER_API_KEY"))),
) if p[2]]


async def complete(msgs):
    if not PROVIDERS:
        raise RuntimeError("no AI provider configured (set GEMINI_API_KEY, GROQ_API_KEY or OPENROUTER_API_KEY)")
    last = None
    for name, fn, _ in PROVIDERS:
        try:
            out = await asyncio.to_thread(fn, msgs)
            if out:
                return out
        except Exception as e:
            last = e
            print(f"provider {name} failed: {e!r}", flush=True)
    raise RuntimeError(f"all providers failed: {last!r}")


hits = defaultdict(deque)
LIMIT, WINDOW = 25, 3600

class Msg(BaseModel):
    role: str
    content: str = Field(max_length=2000)

class ChatIn(BaseModel):
    messages: list[Msg] = Field(max_length=30)

@app.get("/api/health")
def health():
    return {"ok": True, "provider": PROVIDERS[0][0] if PROVIDERS else None}

@app.post("/api/chat")
async def chat(body: ChatIn, request: Request):
    vid = request.headers.get("x-visitor-id") or request.client.host
    q = hits[vid]; now = time.time()
    while q and now - q[0] > WINDOW: q.popleft()
    if len(q) >= LIMIT:
        return JSONResponse({"reply": f"You've reached the chat limit for now. Please call {PHONE_1} or email {EMAIL} and our team will help you directly.", "limited": True})
    q.append(now)
    msgs = [{"role": m.role if m.role in ("user", "assistant") else "user", "content": m.content.strip()[:2000]}
            for m in body.messages[-10:] if m.content.strip()]
    while msgs and msgs[0]["role"] != "user": msgs.pop(0)
    if not msgs:
        return {"reply": "How can I help you today?"}
    try:
        text = await complete(msgs)
        valid = {p["id"] for p in PRODUCTS}
        text = re.sub(r"\[\[product:([a-z0-9\-]+)\]\]", lambda m: m.group(0) if m.group(1) in valid else "", text)
        return {"reply": text}
    except Exception as e:
        print("chat error:", repr(e), flush=True)
        return JSONResponse({"reply": None, "error": "unavailable"}, status_code=503)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
