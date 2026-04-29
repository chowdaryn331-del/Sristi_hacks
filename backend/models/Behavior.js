const mongoose = require('mongoose');

const behaviorSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User',
    index: true,
  },
  typingSpeed: {
    type: Number,
    required: [true, 'Please add typing speed'],
  },
  pauseFrequency: {
    type: Number,
    required: [true, 'Please add pause frequency'],
  },
  appUsageTime: {
    type: Number,
    required: [true, 'Please add app usage time'],
  },
  vocalEnergy: Number,
  vocalPitch: Number,
  vocalPace: Number,
  sentiment: {
    type: String,
    default: 'Neutral'
  },
  timestamp: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Behavior', behaviorSchema);
