const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/users");

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 6;

const getExpiresIn = () => {
  const value = process.env.JWT_EXPIRES_IN || "7d";
  return /^\d+$/.test(value) ? Number(value) : value;
};

const signToken = (user) =>
  jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, {
    expiresIn: getExpiresIn(),
  });

const register = async (req, res) => {
  const { nombre, email, contrasena } = req.body;

  if (typeof contrasena !== "string" || contrasena.length < MIN_PASSWORD_LENGTH) {
    return res
      .status(400)
      .json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres` });
  }

  const user = await User.create({
    nombre,
    email,
    contrasena: await bcrypt.hash(contrasena, SALT_ROUNDS),
  });

  res.status(201).json(user);
};

const login = async (req, res) => {
  const { email, contrasena } = req.body;

  if (typeof email !== "string" || typeof contrasena !== "string") {
    return res.status(400).json({ error: "El email y la contraseña son obligatorios" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+contrasena");
  const matches = user ? await bcrypt.compare(contrasena, user.contrasena) : false;

  if (!matches) {
    return res.status(401).json({ error: "Credenciales inválidas" });
  }

  res.status(200).json({ token: signToken(user), usuario: user });
};

const profile = async (req, res) => {
  res.status(200).json(req.user);
};

module.exports = {
  register,
  login,
  profile,
};
