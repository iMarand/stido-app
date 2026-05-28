const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

router.get('/', bookingController.getAll);
router.post('/', bookingController.create);
router.put('/:id', bookingController.update);
router.delete('/:id', bookingController.delete);
router.post('/calculate-fare', bookingController.calculateFare);
router.get('/monthly-report', bookingController.getMonthlyReport);

module.exports = router;
