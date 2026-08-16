// middleware/auth.js
// Guards routes that require a signed-in user. Relies on express-session -
// req.session.userId is set at login time (see routes/auth.js).

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "You need to sign in first." });
  }
  next();
}

module.exports = { requireAuth };
