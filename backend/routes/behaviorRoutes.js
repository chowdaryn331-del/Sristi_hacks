const express = require('express');
const router = express.Router();
const { storeBehaviorData, getBehaviorData, analyzeBehavior, checkSilence } = require('../controllers/behaviorController');

router.route('/')
  .post(storeBehaviorData);

router.route('/analyze')
  .post(analyzeBehavior);

router.route('/silence/:userId')
  .get(checkSilence);

router.route('/test')
  .get((req, res) => res.json({ success: true, message: 'API is working' }));

router.route('/:userId')
  .get(getBehaviorData);

module.exports = router;
