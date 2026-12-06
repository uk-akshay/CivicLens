const { CATS } = require("./categories");
const BOOST = ["deep","huge","accident","school","hospital","overflow","dangerous","open","burst","child","flood"];
const clamp = n => Math.max(12, Math.min(98, Math.round(n)));

// 1) Rules engine: always works, no API key needed
function rules(text = "", st = {}) {
  const t = String(text).toLowerCase();
  let best = null, sc = 0;
  for (const k in CATS) {
    const s = CATS[k].k.filter(w => t.includes(w)).length;
    if (s > sc) { sc = s; best = k; }
  }
  let conf = sc ? Math.min(97, 78 + sc * 8) : 0;
  if (!best) { best = st.blue > .2 ? "water" : st.dark > .12 ? "pothole" : "garbage"; conf = 66; }
  const boost = BOOST.filter(w => t.includes(w));
  return { cat: best, sev: clamp(CATS[best].b + (st.dark || 0) * 30 + boost.length * 7), conf, boost, src: "rules engine" };
}

// 2) Optional real vision model (Gemini). Used only if GEMINI_API_KEY is set.
async function gemini(image, text) {
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const m = /^data:(image\/\w+);base64,(.+)$/.exec(image);
  if (!m) throw new Error("bad image");
  const prompt = `You triage civic issues from a photo. Citizen note: "${text}".
Return JSON only: {"category":"pothole|garbage|light|water|drain","severity":0-100,"confidence":0-100,"reason":"one short sentence"}`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: m[1], data: m[2] } }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });
  if (!r.ok) throw new Error("gemini " + r.status);
  const j = await r.json();
  const out = JSON.parse(j.candidates[0].content.parts[0].text);
  if (!CATS[out.category]) throw new Error("bad category");
  return out;
}

exports.triage = async function ({ text, stats, image }) {
  const base = rules(text, stats);
  if (process.env.GEMINI_API_KEY && image) {
    try {
      const g = await gemini(image, text);
      return { ...base, cat: g.category, sev: clamp(g.severity + base.boost.length * 4), conf: Math.round(g.confidence), reason: g.reason, src: "Gemini vision" };
    } catch (e) { /* fall back to rules */ }
  }
  return base;
};
