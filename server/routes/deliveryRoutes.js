const express = require('express');
const router = express.Router({ mergeParams: true }); // Enable access to params from parent router
const { createDelivery, getDeliveryData, updateDeliveryData } = require('../controllers/deliveryController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getDeliveryData)
    .post(protect, createDelivery)
    .put(protect, updateDeliveryData);

module.exports = router; 