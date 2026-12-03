const express = require('express');
const { body } = require('express-validator');
const { predictPriceController, getCities, suggestLocality } = require('../controllers/predictionController');

const router = express.Router();

router.get('/cities', getCities);
router.post('/suggest', suggestLocality);

router.post(
  '/',
  [
    body('location').notEmpty().withMessage('Location is required'),
    body('roomType').notEmpty().withMessage('Room type is required'),
    body('numberOfReviews')
      .isNumeric()
      .withMessage('Number of reviews must be numeric'),
    body('availability')
      .isNumeric()
      .withMessage('Availability must be numeric')
  ],
  predictPriceController
);

module.exports = router;