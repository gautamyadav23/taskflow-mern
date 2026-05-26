import { useState, useEffect, useCallback } from 'react';
import { fetchTasks, updateTask, deleteTask } from './api/taskApi';
import StatsCard from './components/StatsCard';
import FilterBar from './components/FilterBar';
import TaskForm from './components/TaskForm';
import TaskCard from './components/TaskCard';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: 'all', minImportance: 1 });
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchTasks(filters);
      setTasks(response.data.tasks || response.data || []);
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Failed to fetch tasks. Please check your connection.';
      setError(message);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleTaskCreated = () => {
    loadTasks();
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      await updateTask(id, updates);
      loadTasks();
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error('Update task error:', err);
      alert(
        err.response?.data?.error ||
          'Failed to update task. Please try again.'
      );
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      loadTasks();
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error('Delete task error:', err);
      alert(
        err.response?.data?.error ||
          'Failed to delete task. Please try again.'
      );
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading tasks...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <p>{error}</p>
          <button className="btn-retry" onClick={loadTasks}>
            🔄 Retry
          </button>
        </div>
      );
    }

    if (tasks.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No tasks found</h3>
          <p>
            Create your first task or adjust your filters to see existing ones.
          </p>
        </div>
      );
    }

    return (
      <div className="task-list">
        {tasks.map((task, index) => (
          <div
            key={task._id}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <TaskCard
              task={task}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>TaskFlow</h1>
        <p className="subtitle">Smart task management with priority scoring</p>
      </header>

      <StatsCard refreshTrigger={refreshTrigger} />

      <FilterBar filters={filters} onFilterChange={handleFilterChange} />

      <TaskForm onTaskCreated={handleTaskCreated} />

      {renderContent()}
    </div>
  );
}

export default App;
