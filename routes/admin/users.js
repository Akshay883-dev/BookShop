// routes/admin/users.js
const express = require("express");
const router = express.Router();
const userController = require("../../controllers/userController");

router.get("/", userController.index);
router.get("/getAll", userController.getAll);
router.post("/lockUnlock", userController.lockUnlock);

module.exports = router;
