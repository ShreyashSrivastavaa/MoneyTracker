const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Protected route
router.get('/', authenticate, getDashboardStats);

module.exports = router;
