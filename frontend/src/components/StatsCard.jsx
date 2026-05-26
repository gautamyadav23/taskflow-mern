import { useState, useEffect } from 'react';
import { fetchStats } from '../api/taskApi';

function StatsCard({ refreshTrigger }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetchStats();
        setStats(response.data);
      } catch (err) {
        setError('Failed to load stats');
        console.error('Stats fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="stats-dashboard">
        <div className="stats-loading">Loading statistics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stats-dashboard">
        <div className="stats-error">{error}</div>
      </div>
    );
  }

  if (!stats) return null;

  const statItems = [
    { label: 'Total Tasks', value: stats.totalTasks ?? 0 },
    { label: 'Pending', value: stats.pendingTasks ?? 0 },
    { label: 'Completed', value: stats.completedTasks ?? 0 },
    {
      label: 'Avg Importance',
      value:
        stats.averageImportance != null
          ? Number(stats.averageImportance).toFixed(1)
          : '0',
    },
    { label: 'Overdue', value: stats.overdueTasks ?? 0 },
  ];

  return (
    <div className="stats-dashboard">
      {statItems.map((item) => (
        <div className="stat-card" key={item.label}>
          <div className="stat-value">{item.value}</div>
          <div className="stat-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
}

export default StatsCard;
