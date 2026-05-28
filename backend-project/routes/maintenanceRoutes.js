const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');

router.get('/', maintenanceController.getAll);
router.post('/', maintenanceController.create);

module.exports = router;
