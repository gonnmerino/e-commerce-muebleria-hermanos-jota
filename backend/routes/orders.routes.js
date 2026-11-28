const express = require("express");
const { create, getMyOrders, getById } = require("../controllers/orders.controller");
const authenticate = require("../middlewares/auth.middleware");
const router = express.Router();

router.use(authenticate);

router.post("/", create);
router.get("/", getMyOrders);
router.get("/:id", getById);

module.exports = router;
