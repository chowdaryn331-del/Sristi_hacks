const Location = require('../models/Location');
const mongoose = require('mongoose');

const mockLocations = {};
const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Update user location
 * @route   POST /api/location
 */
const updateLocation = async (req, res, next) => {
  try {
    const { userId, latitude, longitude } = req.body;

    if (!userId || latitude === undefined || longitude === undefined) {
      res.status(400);
      throw new Error('Please provide userId, latitude, and longitude');
    }

    let locationData;
    if (isDBConnected()) {
      locationData = await Location.create({ userId, latitude, longitude });
    } else {
      locationData = {
        userId,
        latitude,
        longitude,
        timestamp: new Date()
      };
      mockLocations[userId] = locationData;
    }

    res.status(200).json({
      success: true,
      data: locationData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get latest location for a user
 * @route   GET /api/location/:userId
 */
const getLocation = async (req, res, next) => {
  try {
    const { userId } = req.params;

    let location;
    if (isDBConnected()) {
      location = await Location.findOne({ userId }).sort({ timestamp: -1 });
    } else {
      location = mockLocations[userId];
    }

    if (!location) {
      return res.status(200).json({ success: true, data: null });
    }

    res.status(200).json({
      success: true,
      data: location
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { updateLocation, getLocation };
