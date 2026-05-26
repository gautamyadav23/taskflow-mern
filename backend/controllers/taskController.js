const mongoose = require('mongoose');
const Task = require('../models/Task');
const { addPriorityScore, addPriorityScoreToMany } = require('../utils/priorityScore');

/**
 * POST /bfhl/tasks
 * Create a new task.
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, importance, dueDate, status } = req.body;

    const task = new Task({
      title,
      description,
      importance,
      dueDate,
      status,
    });

    const savedTask = await task.save();
    const taskWithScore = addPriorityScore(savedTask);

    res.status(201).json(taskWithScore);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstMessage = Object.values(err.errors)[0].message;
      return res.status(400).json({ error: firstMessage });
    }
    next(err);
  }
};

/**
 * GET /bfhl/tasks
 * Get all tasks with optional filters. Sorted by priorityScore DESC.
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, minImportance } = req.query;
    const filter = {};

    if (status) {
      if (!['pending', 'completed'].includes(status)) {
        return res.status(400).json({ error: 'Status must be either pending or completed' });
      }
      filter.status = status;
    }

    if (minImportance) {
      const minImp = Number(minImportance);
      if (isNaN(minImp)) {
        return res.status(400).json({ error: 'minImportance must be a number' });
      }
      filter.importance = { $gte: minImp };
    }

    const tasks = await Task.find(filter).lean();
    const tasksWithScores = addPriorityScoreToMany(tasks);

    // Sort by priorityScore descending
    tasksWithScores.sort((a, b) => b.priorityScore - a.priorityScore);

    res.status(200).json(tasksWithScores);
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /bfhl/tasks/:id
 * Update a task by ID (partial update).
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const allowedFields = ['title', 'description', 'importance', 'dueDate', 'status'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const taskWithScore = addPriorityScore(updatedTask);
    res.status(200).json(taskWithScore);
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstMessage = Object.values(err.errors)[0].message;
      return res.status(400).json({ error: firstMessage });
    }
    next(err);
  }
};

/**
 * DELETE /bfhl/tasks/:id
 * Delete a task by ID.
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /bfhl/tasks/stats
 * Get task statistics using MongoDB aggregation pipeline with $facet.
 */
const getStats = async (req, res, next) => {
  try {
    const result = await Task.aggregate([
      {
        $facet: {
          totalTasks: [{ $count: 'count' }],
          statusCounts: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ],
          averageImportance: [
            {
              $group: {
                _id: null,
                avg: { $avg: '$importance' },
              },
            },
          ],
          overdueTasks: [
            {
              $match: {
                status: 'pending',
                dueDate: { $lt: new Date() },
              },
            },
            { $count: 'count' },
          ],
          tasksByImportance: [
            {
              $group: {
                _id: '$importance',
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const facet = result[0];

    // Transform totalTasks
    const totalTasks = facet.totalTasks.length > 0 ? facet.totalTasks[0].count : 0;

    // Transform statusCounts
    let pendingTasks = 0;
    let completedTasks = 0;
    for (const item of facet.statusCounts) {
      if (item._id === 'pending') pendingTasks = item.count;
      if (item._id === 'completed') completedTasks = item.count;
    }

    // Transform averageImportance
    const averageImportance =
      facet.averageImportance.length > 0
        ? Number(facet.averageImportance[0].avg.toFixed(2))
        : 0;

    // Transform overdueTasks
    const overdueTasks = facet.overdueTasks.length > 0 ? facet.overdueTasks[0].count : 0;

    // Transform tasksByImportance
    const tasksByImportance = {};
    for (const item of facet.tasksByImportance) {
      tasksByImportance[String(item._id)] = item.count;
    }

    res.status(200).json({
      totalTasks,
      pendingTasks,
      completedTasks,
      averageImportance,
      overdueTasks,
      tasksByImportance,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getStats,
};
