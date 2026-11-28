#!/usr/bin/env python3
"""AI assistant backend for Bin Suhail Office Equipment Trading LLC (port 8000)."""
import os, sys, time, re
from collections import defaultdict, deque
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from anthropic import AsyncAnthropic

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import (COMPANY, PHONE_1, PHONE_2, EMAIL, ADDRESS_LINES, CATEGORIES, PRODUCTS,
                  ALSO_SUPPLIED, SERVICES, FAQS, AUTHORISATIONS)

MODEL = "claude_haiku_4_5"
client = AsyncAnthropic()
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
- Phone: {PHONE_1} and {PHONE_2}. Email: {EMAIL}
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

hits = defaultdict(deque)
LIMIT, WINDOW = 25, 3600

class Msg(BaseModel):
    role: str
    content: str = Field(max_length=2000)

class ChatIn(BaseModel):
    messages: list[Msg] = Field(max_length=30)

@app.get("/api/health")
def health():
    return {"ok": True}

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
        r = await client.messages.create(model=MODEL, max_tokens=400, system=SYSTEM, messages=msgs)
        text = "".join(b.text for b in r.content if getattr(b, "type", "") == "text").strip()
        valid = {p["id"] for p in PRODUCTS}
        text = re.sub(r"\[\[product:([a-z0-9\-]+)\]\]", lambda m: m.group(0) if m.group(1) in valid else "", text)
        return {"reply": text}
    except Exception as e:
        print("chat error:", repr(e), flush=True)
        return JSONResponse({"reply": None, "error": "unavailable"}, status_code=503)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
