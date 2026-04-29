const express = require('express');
const router = express.Router();
const { getReminders, createReminder, toggleReminder, deleteReminder } = require('../controllers/reminderController');

router.route('/')
  .post(createReminder);

router.route('/:userId')
  .get(getReminders);

router.route('/:reminderId')
  .patch(toggleReminder)
  .delete(deleteReminder);

module.exports = router;
