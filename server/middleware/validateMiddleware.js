const { validationResult } = require('express-validator');

/**
 * validateRequest Middleware
 * Checks express-validator results and returns 400 with readable error messages
 * if any input field failed validation.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: formatted[0].message,
      errors: formatted,
    });
  }

  next();
};

module.exports = validateRequest;
