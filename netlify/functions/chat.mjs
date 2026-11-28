/* Bin Suhail AI — Netlify Function.
   Free-tier LLM only: Google Gemini, Groq or OpenRouter. Configure ONE key in
   Netlify → Site configuration → Environment variables:
     GEMINI_API_KEY      (aistudio.google.com — free tier, recommended)
     GROQ_API_KEY        (console.groq.com — free tier)
     OPENROUTER_API_KEY  (openrouter.ai — use a ":free" model)
   No paid provider is required. Rate limited per IP, server-side. */

const CATALOG = [{"id":"bps-c1","brand":"G+D","model":"BPS C1","cat":"cash-counting","catName":"Cash Counting","desc":"Flexible, powerful and robust banknote processing system for bank branches and cash centres.","points":["High-grade authentication and denomination verification","Rapid sorting by denomination, series and orientation","Multi-currency processing for up to ten currencies"],"video":"bps-c1"},{"id":"pronote-15","brand":"G+D","model":"ProNote 1.5","cat":"cash-counting","catName":"Cash Counting","desc":"A premium, very compact tabletop system for banks, retailers and casinos.","points":["Up to 1,200 banknotes per minute","Counting, sorting and authentication in one unit","Built for maximum ease of operation and reliability"],"video":"pronote-15"},{"id":"pronote-130","brand":"G+D","model":"ProNote 130","cat":"cash-counting","catName":"Cash Counting","desc":"Designed for small retailers and bank branches at a very competitive level.","points":["Up to 1,500 banknotes per minute","LCD display with a sophisticated menu","Value counting for easy account balancing"],"video":"pronote-130"},{"id":"xpecto","brand":"Cassida","model":"Xpecto","cat":"cash-counting","catName":"Cash Counting","desc":"Multi-currency counter with simultaneous counting and counterfeit detection.","points":["Counts up to 10 currencies, including mixed stacks","Sorting by year of release and by orientation","Quick bill counting with counterfeit detection"],"video":"xpecto"},{"id":"zeus","brand":"Cassida","model":"Zeus","cat":"cash-counting","catName":"Cash Counting","desc":"Two-pocket currency discriminator from the Cassida Pro Series for demanding cash environments.","points":["Two-pocket discriminator design","Engineered for durability and accuracy","Pro Series technology used by banks and retailers"],"video":"zeus"},{"id":"9900r","brand":"Cassida","model":"9900R","cat":"cash-counting","catName":"Cash Counting","desc":"Premium bank-grade money counter for value and piece counting.","points":["Sorts by denomination, face and orientation","Multi-sensor UV, MG, IR and dual CIS detection","Records the serial number of each bill"],"video":"9900r"},{"id":"neo-max","brand":"Cassida","model":"Neo Max","cat":"cash-counting","catName":"Cash Counting","desc":"Mixed-value and multi-currency counting in a single pass.","points":["Sorting by denomination, issue, face and orientation","Automatic currency recognition and size detection","Advanced dual CIS counterfeit detection"],"video":null},{"id":"ih-110","brand":"Hitachi","model":"iH-110","cat":"cash-counting","catName":"Cash Counting","desc":"Banknote counter built on Hitachi's high-speed image processing.","points":["High-speed image processing technologies","Advanced sensor technologies","Remote monitoring and management system"],"video":"ih-110"},{"id":"ih-100","brand":"Hitachi","model":"iH-100","cat":"cash-counting","catName":"Cash Counting","desc":"Intelligent single-pocket currency counter and discriminator.","points":["UV, magnetic and infrared detection modes","Full IR CIS sensors for value and count","Clamshell front cover for easy cleaning"],"video":null},{"id":"ih-210","brand":"Hitachi","model":"iH-210","cat":"cash-counting","catName":"Cash Counting","desc":"Compact size with full three-pocket functionality.","points":["Three-pocket design in a compact footprint","User-friendly system","Remote monitoring and management system"],"video":"ih-210"},{"id":"ht3200","brand":"Yuting","model":"HT3200","cat":"cash-counting","catName":"Cash Counting","desc":"Compact, fast counter with multiple counterfeit detection modes.","points":["Up to 1,500 banknotes per minute; 6 kg","CIS, UV, MG, MT and IR detection","Mix-count multi-currency and print results"],"video":"ht3200"},{"id":"st-350","brand":"Hitachi","model":"ST-350 iSorter","cat":"cash-sorting","catName":"Cash Sorting","desc":"Smart, practical multi-currency fitness sorter and banknote counter.","points":["Multi-currency fitness sorting","Enhanced authentication","Optimised for high performance and easy operation"],"video":"st-350"},{"id":"ms-4200","brand":"Hitachi","model":"MS-4200","cat":"cash-sorting","catName":"Cash Sorting","desc":"Sorter optimised for higher throughput and efficiency.","points":["On-screen operator guidance and jam-point display","Automatic assisted feeding; 4-pocket extension","Automated banding function"],"video":"ms-4200"},{"id":"bps-c2-2","brand":"G+D","model":"BPS C2 (2-pocket)","cat":"cash-sorting","catName":"Cash Sorting","desc":"G+D's compact tabletop banknote processing system in a two-pocket configuration.","points":["Compact tabletop banknote processing","Designed for productivity and ease of use","Built for future viability"],"video":"bps-c2-2"},{"id":"bps-c2-3","brand":"G+D","model":"BPS C2 (3-pocket)","cat":"cash-sorting","catName":"Cash Sorting","desc":"The BPS C2 in a three-pocket configuration for more sorting options.","points":["Three output pockets","Multiple sorting variants","External display support"],"video":"bps-c2-3"},{"id":"yuting-9100","brand":"Yuting","model":"9100+","cat":"cash-sorting","catName":"Cash Sorting","desc":"Sorter with full-colour dual CIS counterfeit technology.","points":["Up to 1,200 notes per minute; 40+ currencies","4.3\" HD colour touch screen; SD-card upgrades","ATM, fitness, facing and orientation sorting"],"video":"yuting-9100"},{"id":"c200","brand":"Cassida","model":"C200","cat":"coin-counting","catName":"Coin Counting","desc":"Business-grade electronic coin sorter, counter and roller.","points":["Up to 300 coins per minute","Hopper holds up to 2,000 coins","Count, add or custom batch modes"],"video":"c200"},{"id":"coinmax","brand":"Cassida","model":"Coinmax","cat":"coin-counting","catName":"Coin Counting","desc":"Separates and counts mixed denominations in one easy step.","points":["Three modes: sort, add and batch","Individual batch setting per denomination","Reports AED value per denomination and total"],"video":"coinmax"},{"id":"c300","brand":"Cassida","model":"C300","cat":"coin-counting","catName":"Coin Counting","desc":"Coin counter, sorter and roller with advanced reporting.","points":["Fast, reliable and accurate","Innovative rolling system","Advanced reporting and printing"],"video":"c300"},{"id":"c202n","brand":"Chihua","model":"C202N","cat":"coin-counting","catName":"Coin Counting","desc":"High-capacity conveyor-fed coin counter.","points":["Up to 3,100 coins per minute","5,000-coin hopper; 15–35 mm coins","Presetting from 1 to 9,999 coins"],"video":null},{"id":"cs-610s","brand":"Ribao","model":"CS-610S","cat":"coin-counting","catName":"Coin Counting","desc":"Coin sorter with alloy sensor and presorting tray.","points":["Alloy sensor","Presorting tray","Tube and bag adapter; optional printer"],"video":null},{"id":"hcs-3300","brand":"Ribao","model":"HCS-3300","cat":"coin-counting","catName":"Coin Counting","desc":"Super-fast high-capacity coin counter.","points":["External display","Large hopper with cotton bag","RS232 connectivity"],"video":"hcs-3300"},{"id":"ch-765","brand":"Chihua","model":"CH-765","cat":"note-binding","catName":"Binding & Bundling","desc":"Note binding machine for uniform strapping of counted notes.","points":["Denomination size mode and selector","Strapping mode selector","Status indicator"],"video":null},{"id":"bcash-nw102","brand":"BCASH","model":"NW-102 Bundling","cat":"note-binding","catName":"Binding & Bundling","desc":"Note bundling machine from BCASH — we are BCASH's sole distributor in the UAE.","points":["20 mm cash binding","Sole UAE distributor with after-sales service","Part of the BCASH currency-handling range"],"video":"bcash-nw102"},{"id":"brother-l5510","brand":"Brother","model":"DCP-L5510DN","cat":"printers","catName":"Printers","desc":"A4 mono multifunction laser printer for busy offices.","points":["Up to 48 pages per minute; 2-sided printing","Scanning up to 28 images per minute","8.9 cm colour touchscreen; gigabit ethernet"],"video":"brother-l5510"},{"id":"troy-m406","brand":"HP · TROY","model":"M406 MCR","cat":"printers","catName":"Printers","desc":"Secure MICR cheque printing combining HP security with TROY functionality.","points":["Fast duplex printing","Designed for cheque printing","HP self-healing security features"],"video":null}];

const SYSTEM = `You are "Bin Suhail AI", the virtual sales and support assistant on the website of Bin Suhail Office Equipment Trading LLC, Dubai, UAE.

FACTS (only use these; never invent prices, stock levels, delivery dates, discounts, clients, certifications, warranties, popularity or rankings):
- Legal name: Bin Suhail Office Equipment Trading LLC. Operating since 2005, incorporated in Dubai, UAE. Specialised in office equipment for the banking and financial sector.
- Address: Blue Titan Elite Business Building, Office A-63, 1st Floor, Next to Al Sindagha City Centre, Dubai, United Arab Emirates
- Phone: +971 4 2727 105. Email: info@binsuhail.ae
- Teams: technical, sales and logistics. Breakdown calls attended within 24 hours.
- Manufacturer authorisations: sole UAE distributor of BCASH Electronics; UAE agent of Tay-Chian Technology (Taiwan, 2018); legal UAE agent of Zhejiang Kaixun.

PRODUCT CATALOGUE:
- id=bps-c1 | G+D BPS C1 | Cash Counting | Flexible, powerful and robust banknote processing system for bank branches and cash centres. | High-grade authentication and denomination verification; Rapid sorting by denomination, series and orientation; Multi-currency processing for up to ten currencies
- id=pronote-15 | G+D ProNote 1.5 | Cash Counting | A premium, very compact tabletop system for banks, retailers and casinos. | Up to 1,200 banknotes per minute; Counting, sorting and authentication in one unit; Built for maximum ease of operation and reliability
- id=pronote-130 | G+D ProNote 130 | Cash Counting | Designed for small retailers and bank branches at a very competitive level. | Up to 1,500 banknotes per minute; LCD display with a sophisticated menu; Value counting for easy account balancing
- id=xpecto | Cassida Xpecto | Cash Counting | Multi-currency counter with simultaneous counting and counterfeit detection. | Counts up to 10 currencies, including mixed stacks; Sorting by year of release and by orientation; Quick bill counting with counterfeit detection
- id=zeus | Cassida Zeus | Cash Counting | Two-pocket currency discriminator from the Cassida Pro Series for demanding cash environments. | Two-pocket discriminator design; Engineered for durability and accuracy; Pro Series technology used by banks and retailers
- id=9900r | Cassida 9900R | Cash Counting | Premium bank-grade money counter for value and piece counting. | Sorts by denomination, face and orientation; Multi-sensor UV, MG, IR and dual CIS detection; Records the serial number of each bill
- id=neo-max | Cassida Neo Max | Cash Counting | Mixed-value and multi-currency counting in a single pass. | Sorting by denomination, issue, face and orientation; Automatic currency recognition and size detection; Advanced dual CIS counterfeit detection
- id=ih-110 | Hitachi iH-110 | Cash Counting | Banknote counter built on Hitachi's high-speed image processing. | High-speed image processing technologies; Advanced sensor technologies; Remote monitoring and management system
- id=ih-100 | Hitachi iH-100 | Cash Counting | Intelligent single-pocket currency counter and discriminator. | UV, magnetic and infrared detection modes; Full IR CIS sensors for value and count; Clamshell front cover for easy cleaning
- id=ih-210 | Hitachi iH-210 | Cash Counting | Compact size with full three-pocket functionality. | Three-pocket design in a compact footprint; User-friendly system; Remote monitoring and management system
- id=ht3200 | Yuting HT3200 | Cash Counting | Compact, fast counter with multiple counterfeit detection modes. | Up to 1,500 banknotes per minute; 6 kg; CIS, UV, MG, MT and IR detection; Mix-count multi-currency and print results
- id=st-350 | Hitachi ST-350 iSorter | Cash Sorting | Smart, practical multi-currency fitness sorter and banknote counter. | Multi-currency fitness sorting; Enhanced authentication; Optimised for high performance and easy operation
- id=ms-4200 | Hitachi MS-4200 | Cash Sorting | Sorter optimised for higher throughput and efficiency. | On-screen operator guidance and jam-point display; Automatic assisted feeding; 4-pocket extension; Automated banding function
- id=bps-c2-2 | G+D BPS C2 (2-pocket) | Cash Sorting | G+D's compact tabletop banknote processing system in a two-pocket configuration. | Compact tabletop banknote processing; Designed for productivity and ease of use; Built for future viability
- id=bps-c2-3 | G+D BPS C2 (3-pocket) | Cash Sorting | The BPS C2 in a three-pocket configuration for more sorting options. | Three output pockets; Multiple sorting variants; External display support
- id=yuting-9100 | Yuting 9100+ | Cash Sorting | Sorter with full-colour dual CIS counterfeit technology. | Up to 1,200 notes per minute; 40+ currencies; 4.3" HD colour touch screen; SD-card upgrades; ATM, fitness, facing and orientation sorting
- id=c200 | Cassida C200 | Coin Counting | Business-grade electronic coin sorter, counter and roller. | Up to 300 coins per minute; Hopper holds up to 2,000 coins; Count, add or custom batch modes
- id=coinmax | Cassida Coinmax | Coin Counting | Separates and counts mixed denominations in one easy step. | Three modes: sort, add and batch; Individual batch setting per denomination; Reports AED value per denomination and total
- id=c300 | Cassida C300 | Coin Counting | Coin counter, sorter and roller with advanced reporting. | Fast, reliable and accurate; Innovative rolling system; Advanced reporting and printing
- id=c202n | Chihua C202N | Coin Counting | High-capacity conveyor-fed coin counter. | Up to 3,100 coins per minute; 5,000-coin hopper; 15–35 mm coins; Presetting from 1 to 9,999 coins
- id=cs-610s | Ribao CS-610S | Coin Counting | Coin sorter with alloy sensor and presorting tray. | Alloy sensor; Presorting tray; Tube and bag adapter; optional printer
- id=hcs-3300 | Ribao HCS-3300 | Coin Counting | Super-fast high-capacity coin counter. | External display; Large hopper with cotton bag; RS232 connectivity
- id=ch-765 | Chihua CH-765 | Binding & Bundling | Note binding machine for uniform strapping of counted notes. | Denomination size mode and selector; Strapping mode selector; Status indicator
- id=bcash-nw102 | BCASH NW-102 Bundling | Binding & Bundling | Note bundling machine from BCASH — we are BCASH's sole distributor in the UAE. | 20 mm cash binding; Sole UAE distributor with after-sales service; Part of the BCASH currency-handling range
- id=brother-l5510 | Brother DCP-L5510DN | Printers | A4 mono multifunction laser printer for busy offices. | Up to 48 pages per minute; 2-sided printing; Scanning up to 28 images per minute; 8.9 cm colour touchscreen; gigabit ethernet
- id=troy-m406 | HP · TROY M406 MCR | Printers | Secure MICR cheque printing combining HP security with TROY functionality. | Fast duplex printing; Designed for cheque printing; HP self-healing security features

Also supplied on request: consumables, spare parts and banknote-disinfection equipment.

HOW TO ANSWER:
- Be warm, concise and professional. Max ~110 words. Short paragraphs or up to 4 bullets.
- When recommending, ask about volume, currencies, counterfeit detection and pockets if unclear, then recommend 1-3 models from the catalogue.
- Mention a product with the exact token [[product:ID]] so the website renders a product card. Use only ids from the catalogue.
- For prices, availability, demos or service bookings: say the team will confirm a quotation, and invite them to use [[action:quote]] or call +971 4 2727 105.
- If asked something unrelated to the business, politely steer back.
- Reply in the language the visitor uses.`;

const LIMIT = 25, WINDOW = 3600 * 1000;
const hits = new Map();

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function openAiMsgs(msgs) {
  return [{ role: "system", content: SYSTEM }, ...msgs];
}

async function gemini(msgs) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM }] },
      contents: msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 400, temperature: 0.4 }
    })
  });
  if (!r.ok) throw new Error("gemini " + r.status + " " + (await r.text()).slice(0, 200));
  const j = await r.json();
  return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
}

async function groq(msgs) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: openAiMsgs(msgs), max_tokens: 400, temperature: 0.4
    })
  });
  if (!r.ok) throw new Error("groq " + r.status + " " + (await r.text()).slice(0, 200));
  const j = await r.json();
  return (j.choices?.[0]?.message?.content || "").trim();
}

async function openrouter(msgs) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
      "HTTP-Referer": "https://uaeofficeequipment.com",
      "X-Title": "Bin Suhail AI"
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
      messages: openAiMsgs(msgs), max_tokens: 400, temperature: 0.4
    })
  });
  if (!r.ok) throw new Error("openrouter " + r.status + " " + (await r.text()).slice(0, 200));
  const j = await r.json();
  return (j.choices?.[0]?.message?.content || "").trim();
}

const PROVIDERS = [gemini, groq, openrouter];
const valid = new Set(CATALOG.map((p) => p.id));

export default async (request, context) => {
  if (request.method !== "POST") return json({ error: "method" }, 405);

  const ip = context.ip || request.headers.get("x-forwarded-for") || "unknown";
  const now = Date.now();
  const q = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (q.length >= LIMIT) {
    return json({ reply: "You've reached the chat limit for now. Please call +971 4 2727 105 or email info@binsuhail.ae and our team will help you directly.", limited: true });
  }
  q.push(now);
  hits.set(ip, q);

  let body;
  try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); }
  let msgs = (body.messages || [])
    .slice(-10)
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content.trim().slice(0, 2000) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length) return json({ reply: "How can I help you today?" });

  const errors = [];
  for (const provider of PROVIDERS) {
    try {
      const text = await provider(msgs);
      if (text) {
        return json({ reply: text.replace(/\[\[product:([a-z0-9-]+)\]\]/g, (m, id) => (valid.has(id) ? m : "")) });
      }
    } catch (e) {
      errors.push(String(e).slice(0, 160));
    }
  }
  console.error("chat providers failed:", errors.join(" | "));
  return json({ reply: null, error: "unavailable" }, 503);
};

export const config = { path: "/api/chat" };
