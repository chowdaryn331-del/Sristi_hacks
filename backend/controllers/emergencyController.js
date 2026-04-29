const Emergency = require('../models/Emergency');
const mongoose = require('mongoose');

const mockEmergencies = [];
const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Log an emergency event
 * @route   POST /api/emergency
 */
const initiateEmergency = async (req, res, next) => {
  try {
    const { userId, type, latitude, longitude } = req.body;

    if (!userId) {
      res.status(400);
      throw new Error('Please provide userId');
    }

    let newEmergency;
    if (isDBConnected()) {
      newEmergency = await Emergency.create({
        userId,
        type: type || 'Manual',
        location: { latitude, longitude }
      });
    } else {
      newEmergency = {
        _id: 'mock_emergency_' + Date.now(),
        userId,
        type: type || 'Manual',
        location: { latitude, longitude },
        timestamp: new Date()
      };
      mockEmergencies.push(newEmergency);
    }

    res.status(201).json({
      success: true,
      message: 'Emergency logged and call initiated (Simulated)',
      data: newEmergency
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { initiateEmergency };
