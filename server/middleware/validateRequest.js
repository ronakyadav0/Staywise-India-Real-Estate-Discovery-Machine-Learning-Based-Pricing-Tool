/**
 * Factory: Joi validation for request body. Strips unknown keys; replaces body with validated value.
 */
const validateBody = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });
  if (error) {
    return res.status(400).json({
      message: 'Validation failed',
      details: error.details.map((d) => d.message)
    });
  }
  req.body = value;
  next();
};

/**
 * Joi validation for query string (e.g. recommendations, filters).
 */
const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });
  if (error) {
    return res.status(400).json({
      message: 'Validation failed',
      details: error.details.map((d) => d.message)
    });
  }
  req.query = value;
  next();
};

module.exports = { validateBody, validateQuery };
