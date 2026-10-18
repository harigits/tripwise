const express = require('express');
const axios = require('axios');
const router = express.Router();

// @route   GET /api/weather
// @desc    Get weather forecast for a location
// @query   lat, lon
router.get('/', async (req, res, next) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required',
      });
    }

    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: Number(lat),
        longitude: Number(lon),
        current_weather: true,
        daily: 'temperature_2m_max,temperature_2m_min,weathercode',
        timezone: 'auto',
        forecast_days: 5,
      },
    });

    res.json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
