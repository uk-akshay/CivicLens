// Verifies a Supabase access token and returns { email, name, role }.
// If Supabase env vars are not set, the app runs in demo mode (no server-side auth).
exports.configured = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);

exports.getUser = async function (req) {
  if (!exports.configured()) return { demo: true, role: "citizen" };
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  try {
    const r = await fetch(process.env.SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: process.env.SUPABASE_ANON_KEY, Authorization: h }
    });
    if (!r.ok) return null;
    const u = await r.json();
    return {
      email: u.email,
      name: (u.user_metadata || {}).name || "",
      // app_metadata can only be set by an admin, so users cannot promote themselves
      role: (u.app_metadata || {}).role === "authority" ? "authority" : "citizen"
    };
  } catch (e) { return null; }
};
