function FilterBar({ filters, onFilterChange }) {
  const statusOptions = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
  ];

  const handleStatusChange = (status) => {
    onFilterChange({ ...filters, status });
  };

  const handleImportanceChange = (e) => {
    onFilterChange({ ...filters, minImportance: Number(e.target.value) });
  };

  return (
    <div className="filter-bar">
      <div className="filter-group">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            className={`filter-btn ${
              filters.status === option.value ? 'active' : ''
            }`}
            onClick={() => handleStatusChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="slider-container">
        <label>Min Importance:</label>
        <input
          type="range"
          min="1"
          max="5"
          value={filters.minImportance}
          onChange={handleImportanceChange}
        />
        <span className="slider-value">{filters.minImportance}</span>
      </div>
    </div>
  );
}

export default FilterBar;
