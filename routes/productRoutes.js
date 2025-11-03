const express = require("express");
const router = express.Router();
const controller = require("../controllers/productController");

const multer = require("multer");
const path = require("path");

// configure storage with unique name to avoid duplicates
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../public/images/products"));
  },
  filename: (req, file, cb) => {
    // always unique name = timestamp + original extension
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    cb(null, Date.now() + "-" + baseName + ext);
  },
});
const upload = multer({ storage });

router.get("/", controller.index);
router.get("/upsert", controller.upsertForm); 
router.get("/upsert/:id", controller.upsertForm); 
router.post("/upsert", upload.single("image"), controller.save);
router.post("/upsert/:id", upload.single("image"), controller.save); 
router.post("/delete/:id", controller.delete);

module.exports = router; 
