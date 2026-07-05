const express = require('express');
const router = express.Router();
const {
  getTodayQueue,
  confirmAndQueue,
  nextPatient,
  updatePatientRecord
} = require('../controllers/queueController');
const protect = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');

// Today ki queue — doctor, admin, patient sab dekh sakte hain
router.get('/:doctorId', protect, getTodayQueue);

// Admin confirms appointment → queue mein daldo
router.put('/:appointmentId/confirm', protect, role('admin'), confirmAndQueue);

// Doctor next patient dabaye
router.put('/:appointmentId/next', protect, role('doctor'), nextPatient);

// Doctor patient ka record update kare (diagnosis, prescription)
router.put('/:appointmentId/record', protect, role('doctor'), updatePatientRecord);

module.exports = router;