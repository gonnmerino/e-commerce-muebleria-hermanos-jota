const jwt = require("jsonwebtoken");
const User = require("../models/users");

const authenticate = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token de autenticación requerido" });
  }

  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(payload.sub);

  if (!user) {
    return res.status(401).json({ error: "El usuario del token ya no existe" });
  }

  req.user = user;
  next();
};

module.exports = authenticate;
