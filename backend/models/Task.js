const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title must be at most 100 characters'],
    trim: true,
  },
  description: {
    type: String,
    maxlength: [500, 'Description must be at most 500 characters'],
    trim: true,
  },
  importance: {
    type: Number,
    required: [true, 'Importance is required'],
    min: [1, 'Importance must be at least 1'],
    max: [5, 'Importance must be at most 5'],
    validate: {
      validator: function (v) {
        return Number.isInteger(v);
      },
      message: 'Importance must be an integer',
    },
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'completed'],
      message: 'Status must be either pending or completed',
    },
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Task', taskSchema);
