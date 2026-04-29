const express = require('express');
const router = express.Router();
const { getTasks, createTask, toggleTask, deleteTask } = require('../controllers/taskController');

router.route('/')
  .post(createTask);

router.route('/:userId')
  .get(getTasks);

router.route('/:taskId')
  .patch(toggleTask)
  .delete(deleteTask);

module.exports = router;
