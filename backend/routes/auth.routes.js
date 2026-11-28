const express = require("express");
const { register, login, profile } = require("../controllers/auth.controller");
const authenticate = require("../middlewares/auth.middleware");
const router = express.Router();

router.post("/registro", register);
router.post("/login", login);
router.get("/perfil", authenticate, profile);

module.exports = router;
