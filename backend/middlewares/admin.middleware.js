const adminOnly = (req, res, next) => {
  if (req.user?.rol !== "admin") {
    return res.status(403).json({ error: "No tenés permisos para realizar esta acción" });
  }
  next();
};

module.exports = adminOnly;
