const { getUser } = require("../lib/auth");
module.exports = async (req, res) => {
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: "not signed in" });
  res.status(200).json(user);
};
