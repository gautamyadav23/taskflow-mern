import { useState } from 'react';
import { createTask } from '../api/taskApi';

function TaskForm({ onTaskCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    importance: '',
    dueDate: '',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must be 100 characters or less';
    }

    if (formData.description.length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }

    if (!formData.importance) {
      newErrors.importance = 'Importance is required';
    } else {
      const imp = Number(formData.importance);
      if (imp < 1 || imp > 5) {
        newErrors.importance = 'Importance must be between 1 and 5';
      }
    }

    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    } else {
      const selected = new Date(formData.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected <= today) {
        newErrors.dueDate = 'Due date must be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    try {
      setSubmitting(true);
      await createTask({
        title: formData.title.trim(),
        description: formData.description.trim(),
        importance: Number(formData.importance),
        dueDate: formData.dueDate,
      });
      setFormData({ title: '', description: '', importance: '', dueDate: '' });
      setErrors({});
      onTaskCreated();
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to create task. Please try again.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="task-form">
      <div className="form-toggle" onClick={() => setIsOpen(!isOpen)}>
        <h2>✨ Create New Task</h2>
        <span className={`form-toggle-icon ${isOpen ? 'open' : ''}`}>▼</span>
      </div>

      <div className={`form-content ${isOpen ? 'expanded' : ''}`}>
        {apiError && <div className="form-error">{apiError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="Enter task title..."
                value={formData.title}
                onChange={handleChange}
              />
              {errors.title && (
                <span className="validation-error">{errors.title}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="importance">Importance</label>
              <select
                id="importance"
                name="importance"
                value={formData.importance}
                onChange={handleChange}
              >
                <option value="">Select importance</option>
                <option value="1">1 — Low</option>
                <option value="2">2 — Below Average</option>
                <option value="3">3 — Medium</option>
                <option value="4">4 — Above Average</option>
                <option value="5">5 — Critical</option>
              </select>
              {errors.importance && (
                <span className="validation-error">{errors.importance}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="dueDate">Due Date</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
              {errors.dueDate && (
                <span className="validation-error">{errors.dueDate}</span>
              )}
            </div>

            <div className="form-group">
              {/* Spacer for grid alignment */}
              <label>&nbsp;</label>
              <div style={{ display: 'flex', alignItems: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {formData.description.length > 0 && (
                  <span>{formData.description.length}/500 characters</span>
                )}
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe your task (optional)..."
                value={formData.description}
                onChange={handleChange}
                rows={3}
              />
              {errors.description && (
                <span className="validation-error">{errors.description}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={submitting}
            >
              {submitting ? '⏳ Creating...' : '🚀 Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;
