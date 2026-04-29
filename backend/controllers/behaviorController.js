const Behavior = require('../models/Behavior');
const StressPrediction = require('../models/StressPrediction');
const { getSupportMessage, getFatigueMessage } = require('../services/messageEngine');
const User = require('../models/User');
const mongoose = require('mongoose');

// In-memory fallback storage
const mockDB = {
  behaviors: [],
  predictions: [],
  users: [
    {
      _id: '69f1ad2eda0559ee50fdfdab',
      name: 'Test User (Mock)',
      role: 'caregiver',
      consentGiven: true,
      trackingEnabled: true
    }
  ]
};

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Store user behavior data (Raw)
 * @route   POST /api/behavior
 * @access  Public
 */
const storeBehaviorData = async (req, res, next) => {
  try {
    const { userId, typingSpeed, pauseFrequency, appUsageTime, sentiment, vocalEnergy, vocalPitch, vocalPace } = req.body;

    if (!userId) {
      res.status(400);
      throw new Error('Please provide a userId');
    }

    let user;
    if (isDBConnected()) {
      user = await User.findById(userId);
      if (!user) {
        console.log(`👤 User ${userId} not found in DB. Creating a new test user...`);
        user = await User.create({
          _id: userId,
          name: 'CareBuddy User',
          role: 'caregiver',
          consentGiven: true,
          trackingEnabled: true
        });
      }
    } else {
      user = mockDB.users.find(u => u._id === userId);
      if (!user) {
        user = {
          _id: userId,
          name: 'CareBuddy User (Mock)',
          role: 'caregiver',
          consentGiven: true,
          trackingEnabled: true
        };
        mockDB.users.push(user);
      }
    }

    if (!user.consentGiven || !user.trackingEnabled) {
      res.status(403);
      throw new Error('Privacy Policy: Tracking is disabled or consent not granted by user');
    }

    let newData;
    if (isDBConnected()) {
      newData = await Behavior.create({
        userId,
        typingSpeed,
        pauseFrequency,
        appUsageTime,
        sentiment: sentiment || 'Neutral',
        vocalEnergy,
        vocalPitch,
        vocalPace
      });
    } else {
      newData = {
        _id: 'mock_' + Date.now(),
        userId,
        typingSpeed,
        pauseFrequency,
        appUsageTime,
        timestamp: new Date()
      };
      mockDB.behaviors.push(newData);
    }

    res.status(201).json({
      success: true,
      data: newData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch user behavior data
 * @route   GET /api/behavior/:userId
 * @access  Public
 */
const getBehaviorData = async (req, res, next) => {
  try {
    const { userId } = req.params;

    let userData;
    if (isDBConnected()) {
      userData = await Behavior.find({ userId }).sort({ timestamp: -1 });
    } else {
      userData = mockDB.behaviors
        .filter(b => b.userId === userId)
        .sort((a, b) => b.timestamp - a.timestamp);
    }

    res.status(200).json({
      success: true,
      count: userData.length,
      data: userData
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Analyze behavior data and get stress prediction from ML service
 * @route   POST /api/behavior/analyze
 * @access  Public
 */
const analyzeBehavior = async (req, res, next) => {
  try {
    const { userId, typingSpeed, pauseFrequency, appUsageTime, sentiment, vocalEnergy, vocalPitch, vocalPace } = req.body;

    if (!userId || typingSpeed === undefined || pauseFrequency === undefined || appUsageTime === undefined) {
      res.status(400);
      throw new Error('Please provide userId, typingSpeed, pauseFrequency, and appUsageTime');
    }

    let user;
    if (isDBConnected()) {
      user = await User.findById(userId);
      if (!user) {
        console.log(`👤 User ${userId} not found in DB. Creating a new test user...`);
        user = await User.create({
          _id: userId,
          name: 'CareBuddy User',
          role: 'caregiver',
          consentGiven: true,
          trackingEnabled: true
        });
      }
    } else {
      user = mockDB.users.find(u => u._id === userId);
      if (!user) {
        user = {
          _id: userId,
          name: 'CareBuddy User (Mock)',
          role: 'caregiver',
          consentGiven: true,
          trackingEnabled: true
        };
        mockDB.users.push(user);
      }
    }

    if (!user.consentGiven || !user.trackingEnabled) {
      res.status(403);
      throw new Error('Privacy Policy: Tracking is disabled or consent not granted by user');
    }

    // 1. Save behavior data
    let behaviorData;
    if (isDBConnected()) {
      behaviorData = await Behavior.create({
        userId,
        typingSpeed,
        pauseFrequency,
        appUsageTime,
        sentiment: sentiment || 'Neutral',
        vocalEnergy,
        vocalPitch,
        vocalPace
      });
    } else {
      behaviorData = {
        _id: 'mock_' + Date.now(),
        userId,
        typingSpeed,
        pauseFrequency,
        appUsageTime,
        timestamp: new Date()
      };
      mockDB.behaviors.push(behaviorData);
    }

    // 2. Call ML API
    let stressLevel = null;
    try {
      const mlApiUrl = process.env.ML_API_URL || 'http://127.0.0.1:5000/predict';
      
      const response = await fetch(mlApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          typingSpeed,
          pauseFrequency,
          appUsageTime
        })
      });

      if (!response.ok) {
        throw new Error(`ML API returned status: ${response.status}`);
      }

      const mlData = await response.json();
      stressLevel = mlData.stressLevel;
    } catch (error) {
      console.error('Failed to communicate with ML API:', error.message);
      
      // Simulation Fallback: If ML service is down, generate a simulated prediction
      // based on the typingSpeed and pauseFrequency for demonstration.
      let simulatedLevel = 'low';
      if (typingSpeed < 30 || pauseFrequency > 15) simulatedLevel = 'high';
      else if (typingSpeed < 60 || pauseFrequency > 8) simulatedLevel = 'medium';
      
      console.warn(`🔮 ML Service unavailable. Simulated prediction generated: ${simulatedLevel}`);
      stressLevel = simulatedLevel;
      
      // We continue with the simulated level instead of returning a 207 immediately
      // unless the user specifically wants to know about the failure.
    }

    // 3. Map categorical level to a generic score
    let stressScore = 0;
    if (stressLevel === 'low') stressScore = 20;
    else if (stressLevel === 'medium') stressScore = 50;
    else if (stressLevel === 'high') stressScore = 80;

    // 4. Save prediction
    let predictionData;
    if (isDBConnected()) {
      predictionData = await StressPrediction.create({
        userId,
        stressScore,
        level: stressLevel
      });
    } else {
      predictionData = {
        _id: 'mock_pred_' + Date.now(),
        userId,
        stressScore,
        level: stressLevel,
        timestamp: new Date()
      };
      mockDB.predictions.push(predictionData);
    }

    // 5. Fatigue Signature Analysis (Long-term pattern)
    let finalSupportMessage = getSupportMessage(stressLevel);
    
    try {
      const history = await Behavior.find({ userId }).sort({ timestamp: -1 }).limit(5);
      if (history.length >= 3) {
        const avgEnergy = history.reduce((acc, curr) => acc + (curr.vocalEnergy || 0), 0) / history.length;
        const avgPace = history.reduce((acc, curr) => acc + (curr.vocalPace || 0), 0) / history.length;
        
        // Consistent Exhaustion: Consistent low energy and slow pace over 5 entries
        if (avgEnergy < 15 && avgPace < 30) {
          finalSupportMessage = getFatigueMessage('consistent');
        } 
        // Temporary Tiredness: Just the current entry is low
        else if (vocalEnergy < 10) {
          finalSupportMessage = getFatigueMessage('temporary');
        }
      }
    } catch (err) {
      console.log("Fatigue analysis error:", err.message);
    }

    res.status(200).json({
      success: true,
      data: {
        behavior: behaviorData,
        prediction: predictionData,
        supportMessage: finalSupportMessage
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check for prolonged silence/reduced activity
 * @route   GET /api/behavior/silence/:userId
 * @access  Public
 */
const checkSilence = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { getSilenceMessage } = require('../services/messageEngine');

    let lastEntry;
    if (isDBConnected()) {
      lastEntry = await Behavior.findOne({ userId }).sort({ timestamp: -1 });
    } else {
      lastEntry = mockDB.behaviors.find(b => b.userId === userId);
    }

    if (!lastEntry) {
      return res.status(200).json({ success: true, silent: false });
    }

    const lastTime = new Date(lastEntry.timestamp);
    const now = new Date();
    const hoursDiff = (now - lastTime) / (1000 * 60 * 60);

    // If more than 4 hours of silence (demo threshold)
    if (hoursDiff > 4) {
      return res.status(200).json({
        success: true,
        silent: true,
        message: getSilenceMessage()
      });
    }

    res.status(200).json({ success: true, silent: false });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  storeBehaviorData,
  getBehaviorData,
  analyzeBehavior,
  checkSilence
};
