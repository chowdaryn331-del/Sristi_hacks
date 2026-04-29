const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  medicineName: {
    type: String,
    required: [true, 'Please add a medicine name'],
    trim: true,
  },
  time: {
    type: String,
    required: [true, 'Please add a time (e.g. 08:00 AM)'],
  },
  taken: {
    type: Boolean,
    default: false,
  },
  date: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Reminder', reminderSchema);
