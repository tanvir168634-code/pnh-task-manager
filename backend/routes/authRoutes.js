const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getInternsOverview, 
  updateProfile, 
  changePassword 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Auth routes
router.post('/register', register);
router.post('/login', login);

// Profile & Security Settings routes
router.put('/update-profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Overview of all registered interns
router.get('/interns-overview', protect, getInternsOverview);

module.exports = router;