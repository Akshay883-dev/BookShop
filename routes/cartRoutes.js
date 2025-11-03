const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");

router.get("/", cartController.index);
router.get("/plus/:id", cartController.plus);
router.get("/minus/:id", cartController.minus);
router.get("/delete/:id", cartController.delete);

router.get("/summary", cartController.summaryGet);
router.post("/summary", cartController.summaryPost);

router.get("/orderConfirmation/:id", cartController.orderConfirmation);

// Previous Orders routes
router.get("/previousOrders", cartController.previousOrders);
router.post("/addPreviousItemsToCart", cartController.addPreviousItemsToCart);

module.exports = router;
