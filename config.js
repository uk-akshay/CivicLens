// Public auth config (the Supabase anon key is designed to be public).
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const url = process.env.SUPABASE_URL || "", anonKey = process.env.SUPABASE_ANON_KEY || "";
  res.status(200).json({ configured: !!(url && anonKey), url, anonKey });
};
