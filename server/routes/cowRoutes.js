const express = require('express');
const router = express.Router();
const { createCow, getCows, getCowById, updateCow, deleteCow } = require('../controllers/cowController');
const { protect } = require('../middleware/authMiddleware');
const deliveryRoutes = require('./deliveryRoutes');

// All routes are protected
router.use(protect);

// Mount delivery routes
router.use('/:id/delivery', deliveryRoutes);

router.route('/')
    .post(createCow)
    .get(getCows);

router.route('/:id')
    .get(getCowById)
    .put(updateCow)
    .delete(deleteCow);

module.exports = router; 