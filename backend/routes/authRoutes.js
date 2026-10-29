const express = require('express');
const router = express.Router();
const { register, login, getInternsOverview } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Auth routes
router.post('/register', register);
router.post('/login', login);

// New endpoint for fetching overview of all registered interns
router.get('/interns-overview', protect, getInternsOverview);

module.exports = router;