const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

// show home page with all products
router.get('/', homeController.index);

// ajax search endpoint
router.get('/search', homeController.searchSuggestions);

// product details
router.get("/details/:id", homeController.detailsGet);
router.post("/details/:id", homeController.detailsPost);

module.exports = router;
