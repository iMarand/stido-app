const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');

router.get('/', driverController.getAll);
router.post('/', driverController.create);
router.get('/available', driverController.getAvailable);

module.exports = router;
