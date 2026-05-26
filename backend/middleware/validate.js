const { validationResult } = require('express-validator');

/**
 * Middleware that checks express-validator's validationResult.
 * Returns 400 with the first error message if validation fails.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: errors.array()[0].msg });
  }
  next();
}

module.exports = { handleValidationErrors };
