const express = require('express');
const router = express.Router();
const { updateLocation, getLocation } = require('../controllers/locationController');

router.route('/')
  .post(updateLocation);

router.route('/:userId')
  .get(getLocation);

module.exports = router;
