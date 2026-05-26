/**
 * Calculate the priority score for a task.
 * Formula: priorityScore = (importance * 10) + (100 / max(daysUntilDue, 1))
 * Returns 0 for completed tasks.
 * @param {Object} task - Task document (plain object or mongoose doc)
 * @returns {number} Priority score rounded to 2 decimals
 */
function calculatePriorityScore(task) {
  if (task.status === 'completed') {
    return 0;
  }

  const now = new Date();
  const dueDate = new Date(task.dueDate);
  let daysUntilDue = Math.floor((dueDate - now) / (1000 * 60 * 60 * 24));
  daysUntilDue = Math.max(daysUntilDue, 1);

  const score = (task.importance * 10) + (100 / daysUntilDue);
  return Number(score.toFixed(2));
}

/**
 * Add priorityScore field to a single task object.
 * @param {Object} task - Task document (lean or toObject)
 * @returns {Object} Task with priorityScore added
 */
function addPriorityScore(task) {
  const taskObj = task.toObject ? task.toObject() : { ...task };
  taskObj.priorityScore = calculatePriorityScore(taskObj);
  return taskObj;
}

/**
 * Add priorityScore field to an array of task objects.
 * @param {Array} tasks - Array of task documents
 * @returns {Array} Tasks with priorityScore added
 */
function addPriorityScoreToMany(tasks) {
  return tasks.map((task) => addPriorityScore(task));
}

module.exports = {
  calculatePriorityScore,
  addPriorityScore,
  addPriorityScoreToMany,
};
