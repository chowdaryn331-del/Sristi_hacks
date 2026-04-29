const Task = require('../models/Task');
const mongoose = require('mongoose');

// In-memory fallback storage
const mockTasks = [];

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Get all tasks for a user
 * @route   GET /api/tasks/:userId
 */
const getTasks = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    let tasks;
    if (isDBConnected()) {
      tasks = await Task.find({ userId }).sort({ createdAt: -1 });
    } else {
      tasks = mockTasks.filter(t => t.userId === userId);
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { userId, title } = req.body;

    if (!userId || !title) {
      res.status(400);
      throw new Error('Please provide userId and title');
    }

    let newTask;
    if (isDBConnected()) {
      newTask = await Task.create({ userId, title });
    } else {
      newTask = {
        _id: 'mock_task_' + Date.now(),
        userId,
        title,
        completed: false,
        createdAt: new Date()
      };
      mockTasks.push(newTask);
    }

    res.status(201).json({
      success: true,
      data: newTask
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle task completion
 * @route   PATCH /api/tasks/:taskId
 */
const toggleTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    if (isDBConnected()) {
      const task = await Task.findById(taskId);
      if (!task) {
        res.status(404);
        throw new Error('Task not found');
      }
      task.completed = !task.completed;
      await task.save();
      res.status(200).json({ success: true, data: task });
    } else {
      const task = mockTasks.find(t => t._id === taskId);
      if (!task) {
        res.status(404);
        throw new Error('Task not found');
      }
      task.completed = !task.completed;
      res.status(200).json({ success: true, data: task });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:taskId
 */
const deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    if (isDBConnected()) {
      await Task.findByIdAndDelete(taskId);
    } else {
      const index = mockTasks.findIndex(t => t._id === taskId);
      if (index !== -1) mockTasks.splice(index, 1);
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  toggleTask,
  deleteTask
};
