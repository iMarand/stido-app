const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');

router.get('/', vehicleController.getAll);
router.post('/', vehicleController.create);
router.get('/available', vehicleController.getAvailable);
router.get('/types', vehicleController.getVehicleTypes);

module.exports = router;
