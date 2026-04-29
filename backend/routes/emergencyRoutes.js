const express = require('express');
const router = express.Router();
const { initiateEmergency } = require('../controllers/emergencyController');

router.post('/', initiateEmergency);

module.exports = router;
