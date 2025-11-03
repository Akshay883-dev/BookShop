const express = require("express");
const router = express.Router();
const controller = require("../controllers/companyController");

router.get("/", controller.index);
router.get("/upsert", controller.upsertForm);        
router.get("/upsert/:id", controller.upsertForm);    
router.post("/upsert", controller.upsert);           
router.post("/upsert/:id", controller.upsert);       
router.post("/delete/:id", controller.delete);

module.exports = router;
