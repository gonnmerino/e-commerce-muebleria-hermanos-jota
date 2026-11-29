const express = require('express');
const { getAll, create, update, remove } = require("../controllers/categories.controller");
const authenticate = require("../middlewares/auth.middleware");
const adminOnly = require("../middlewares/admin.middleware");
const router = express.Router();

router.get('/', getAll)
router.post('/', authenticate, adminOnly, create)
router.put('/:id', authenticate, adminOnly, update)
router.delete('/:id', authenticate, adminOnly, remove)

module.exports = router;
