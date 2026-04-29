const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: String,
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
  },
  role: {
    type: String,
    default: 'caregiver',
    enum: ['caregiver', 'admin'],
  },
  consentGiven: {
    type: Boolean,
    default: false,
  },
  trackingEnabled: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true // Automatically creates createdAt and updatedAt
});

module.exports = mongoose.model('User', userSchema);
