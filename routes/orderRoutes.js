const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");

router.get("/", orderController.index);
router.get("/getAll", orderController.getAll);
router.get("/details/:id", orderController.details);

module.exports = router;
