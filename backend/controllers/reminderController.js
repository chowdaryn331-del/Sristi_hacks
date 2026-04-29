const Reminder = require('../models/Reminder');
const mongoose = require('mongoose');

// In-memory fallback storage
const mockReminders = [];

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Get all medication reminders for a user
 * @route   GET /api/reminders/:userId
 */
const getReminders = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    let reminders;
    if (isDBConnected()) {
      reminders = await Reminder.find({ userId }).sort({ time: 1 });
    } else {
      reminders = mockReminders.filter(r => r.userId === userId);
    }

    res.status(200).json({
      success: true,
      count: reminders.length,
      data: reminders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new medication reminder
 * @route   POST /api/reminders
 */
const createReminder = async (req, res, next) => {
  try {
    const { userId, medicineName, time } = req.body;

    if (!userId || !medicineName || !time) {
      res.status(400);
      throw new Error('Please provide userId, medicineName, and time');
    }

    let newReminder;
    if (isDBConnected()) {
      newReminder = await Reminder.create({ userId, medicineName, time });
    } else {
      newReminder = {
        _id: 'mock_reminder_' + Date.now(),
        userId,
        medicineName,
        time,
        taken: false,
        createdAt: new Date()
      };
      mockReminders.push(newReminder);
    }

    res.status(201).json({
      success: true,
      data: newReminder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle medication as taken
 * @route   PATCH /api/reminders/:reminderId
 */
const toggleReminder = async (req, res, next) => {
  try {
    const { reminderId } = req.params;

    if (isDBConnected()) {
      const reminder = await Reminder.findById(reminderId);
      if (!reminder) {
        res.status(404);
        throw new Error('Reminder not found');
      }
      reminder.taken = !reminder.taken;
      await reminder.save();
      res.status(200).json({ success: true, data: reminder });
    } else {
      const reminder = mockReminders.find(r => r._id === reminderId);
      if (!reminder) {
        res.status(404);
        throw new Error('Reminder not found');
      }
      reminder.taken = !reminder.taken;
      res.status(200).json({ success: true, data: reminder });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a reminder
 * @route   DELETE /api/reminders/:reminderId
 */
const deleteReminder = async (req, res, next) => {
  try {
    const { reminderId } = req.params;

    if (isDBConnected()) {
      await Reminder.findByIdAndDelete(reminderId);
    } else {
      const index = mockReminders.findIndex(r => r._id === reminderId);
      if (index !== -1) mockReminders.splice(index, 1);
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReminders,
  createReminder,
  toggleReminder,
  deleteReminder
};
