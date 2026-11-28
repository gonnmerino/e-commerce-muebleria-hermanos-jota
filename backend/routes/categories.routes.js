const express = require('express');
const { getAll, create } = require("../controllers/categories.controller");
const authenticate = require("../middlewares/auth.middleware");
const adminOnly = require("../middlewares/admin.middleware");
const router = express.Router();

router.get('/', getAll)
router.post('/', authenticate, adminOnly, create)

module.exports = router;
