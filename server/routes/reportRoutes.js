const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateCattleReports, generateCattleList, generateDeliveryDistribution, generateJMRGraph } = require('../controllers/reportController');

// Generate reports
router.post('/cattle', protect, generateCattleReports);
router.post('/cattle-list', protect, generateCattleList);
router.post('/delivery-distribution', protect, generateDeliveryDistribution);
router.post('/jmr-graph', protect, generateJMRGraph);

module.exports = router; 