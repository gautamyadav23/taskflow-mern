import axios from 'axios';

const API_BASE = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/bfhl/tasks`;

export const fetchTasks = (filters = {}) => {
  const params = {};
  if (filters.status && filters.status !== 'all') params.status = filters.status;
  if (filters.minImportance && filters.minImportance > 1) params.minImportance = filters.minImportance;
  return axios.get(API_BASE, { params });
};

export const createTask = (taskData) => axios.post(API_BASE, taskData);
export const updateTask = (id, updates) => axios.patch(`${API_BASE}/${id}`, updates);
export const deleteTask = (id) => axios.delete(`${API_BASE}/${id}`);
export const fetchStats = () => axios.get(`${API_BASE}/stats`);
