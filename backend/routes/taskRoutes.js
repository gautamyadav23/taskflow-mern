const express = require('express');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validate');
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getStats,
} = require('../controllers/taskController');

const router = express.Router();

// Validation chains
const createValidation = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be at most 500 characters')
    .trim(),
  body('importance')
    .notEmpty()
    .withMessage('Importance is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Importance must be an integer between 1 and 5'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Due date must be a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Due date must be in the future');
      }
      return true;
    }),
  handleValidationErrors,
];

const updateValidation = [
  body('title')
    .optional()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be at most 500 characters')
    .trim(),
  body('importance')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Importance must be an integer between 1 and 5'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('status')
    .optional()
    .isIn(['pending', 'completed'])
    .withMessage('Status must be either pending or completed'),
  handleValidationErrors,
];

// Stats route MUST be before /:id routes
router.get('/tasks/stats', getStats);

// CRUD routes
router.post('/tasks', createValidation, createTask);
router.get('/tasks', getTasks);
router.patch('/tasks/:id', updateValidation, updateTask);
router.delete('/tasks/:id', deleteTask);

module.exports = router;
