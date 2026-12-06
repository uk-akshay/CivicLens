// Demo store: lives in server memory and resets on cold starts.
// For real persistence swap `store` for a Supabase table.
const { CATS } = require("../lib/categories");
const { getUser } = require("../lib/auth");
const store = [];

module.exports = async (req, res) => {
  const user = await getUser(req);
  if (req.method === "GET") {
    if (!user || (!user.demo && user.role !== "authority")) return res.status(403).json({ error: "authority only" });
    return res.status(200).json({ count: store.length, issues: store });
  }
  if (req.method === "POST") {
    if (!user) return res.status(401).json({ error: "sign in required" });
    const b = req.body || {};
    const ok = CATS[b.cat] && Number.isFinite(b.x) && Number.isFinite(b.y) && b.sev >= 0 && b.sev <= 100;
    if (!ok) return res.status(400).json({ error: "invalid issue" });
    const issue = { id: String(b.id).slice(0, 20), cat: b.cat, x: b.x, y: b.y, sev: b.sev, desc: String(b.desc || "").slice(0, 300), by: user.email || "demo", createdAt: Date.now() };
    store.unshift(issue);
    return res.status(201).json(issue);
  }
  res.status(405).json({ error: "method not allowed" });
};
