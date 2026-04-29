const mongoose = require('mongoose');

const stressPredictionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User',
    index: true,
  },
  stressScore: {
    type: Number,
    required: [true, 'Please add a stress score'],
    min: 0,
    max: 100,
  },
  level: {
    type: String,
    required: [true, 'Please add a stress level'],
    enum: ['low', 'medium', 'high'],
  },
  timestamp: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('StressPrediction', stressPredictionSchema);
