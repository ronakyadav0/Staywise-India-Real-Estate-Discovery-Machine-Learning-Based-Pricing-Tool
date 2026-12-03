const express = require('express');
const { query } = require('express-validator');
const { getRecommendationsController } = require('../controllers/recommendationController');

const router = express.Router();

router.get(
  '/',
  [
    query('budget')
      .optional()
      .isNumeric()
      .withMessage('Budget must be numeric'),
    query('location')
      .optional()
      .isString()
      .withMessage('Location must be a string'),
    query('roomType')
      .optional()
      .isString()
      .withMessage('Room type must be a string')
  ],
  getRecommendationsController
);

module.exports = router;