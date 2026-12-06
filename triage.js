const { triage } = require("../lib/triage");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { text = "", stats = {}, image = null } = req.body || {};
  if (typeof text !== "string" || text.length > 500) return res.status(400).json({ error: "bad text" });
  if (image && (typeof image !== "string" || image.length > 1500000)) return res.status(413).json({ error: "image too large" });
  try {
    res.status(200).json(await triage({ text, stats, image }));
  } catch (e) {
    res.status(500).json({ error: "triage failed" });
  }
};
