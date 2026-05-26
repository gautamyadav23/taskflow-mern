function TaskCard({ task, onUpdate, onDelete }) {
  const getRelativeDate = (dateString) => {
    if (!dateString) return null;
    const due = new Date(dateString);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`, isOverdue: true };
    } else if (diffDays === 0) {
      return { text: 'due today', isOverdue: false };
    } else if (diffDays === 1) {
      return { text: 'due tomorrow', isOverdue: false };
    } else {
      return { text: `in ${diffDays} days`, isOverdue: false };
    }
  };

  const renderStars = (importance) => {
    return '★'.repeat(importance) + '☆'.repeat(5 - importance);
  };

  const isHighPriority = task.priorityScore >= 50;
  const isCompleted = task.status === 'completed';
  const dueInfo = getRelativeDate(task.dueDate);

  const handleComplete = () => {
    onUpdate(task._id, { status: 'completed' });
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${task.title}"? This action cannot be undone.`)) {
      onDelete(task._id);
    }
  };

  const cardClasses = [
    'task-card',
    isHighPriority ? 'high-priority' : '',
    isCompleted ? 'completed-card' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClasses}>
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span
          className={`badge ${
            isCompleted ? 'badge-status-completed' : 'badge-status-pending'
          }`}
        >
          {isCompleted ? '✓ Completed' : '◷ Pending'}
        </span>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        {isHighPriority && (
          <span className="badge badge-priority">🔥 High Priority</span>
        )}
        <span className="badge badge-score">
          Score: {task.priorityScore}
        </span>
        <span className="badge badge-importance">
          {renderStars(task.importance)}
        </span>
        {dueInfo && (
          <span className={`badge badge-due ${dueInfo.isOverdue ? 'overdue' : ''}`}>
            📅 {dueInfo.text}
          </span>
        )}
      </div>

      <div className="task-actions">
        {!isCompleted && (
          <button className="btn-complete" onClick={handleComplete}>
            ✓ Mark Complete
          </button>
        )}
        <button className="btn-delete" onClick={handleDelete}>
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
