const express = require('express');
const { getHeatmapData } = require('../controllers/mapController');

const router = express.Router();

router.get('/heatmap', getHeatmapData);

module.exports = router;
