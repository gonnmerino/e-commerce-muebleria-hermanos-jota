const express = require("express");
const { create, getMyOrders, getById, getAll, updateStatus } = require("../controllers/orders.controller");
const authenticate = require("../middlewares/auth.middleware");
const adminOnly = require("../middlewares/admin.middleware");
const router = express.Router();

router.use(authenticate);

router.post("/", create);
router.get("/", getMyOrders);
router.get("/todos", adminOnly, getAll);
router.put("/:id/estado", adminOnly, updateStatus);
router.get("/:id", getById);

module.exports = router;
