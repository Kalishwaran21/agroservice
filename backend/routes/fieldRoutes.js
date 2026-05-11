const express = require('express');
const router = express.Router();
const { createField, getMyFields, deleteField, getAllFields } = require('../controllers/fieldController');
const { protect } = require('../middleware/authMiddleware');

router.route('/all').get(protect, getAllFields);

router.route('/')
    .post(protect, createField)
    .get(protect, getMyFields);

router.route('/:id')
    .delete(protect, deleteField);

module.exports = router;
