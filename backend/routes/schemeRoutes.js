const express = require('express');
const router = express.Router();
const { getSchemes, createScheme } = require('../controllers/schemeController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(getSchemes)
    .post(protect, admin, createScheme);

module.exports = router;
