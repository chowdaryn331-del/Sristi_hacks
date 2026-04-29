const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Create a test user
router.post('/create-test', async (req, res) => {
  try {
    const testUser = await User.create({
      name: 'Test User',
      role: 'caregiver',
      consentGiven: true,
      trackingEnabled: true
    });

    res.status(201).json({
      success: true,
      data: testUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;