const express = require('express');
const {getById, getAll, create, deleteProduct, update} = require("../controllers/products.controller");
const authenticate = require("../middlewares/auth.middleware");
const adminOnly = require("../middlewares/admin.middleware");
const router = express.Router();

router.get('/', getAll)
router.get('/:id', getById)
router.post('/', authenticate, adminOnly, create)
router.put('/:id', authenticate, adminOnly, update)
router.delete('/:id', authenticate, adminOnly, deleteProduct)

module.exports = router;
