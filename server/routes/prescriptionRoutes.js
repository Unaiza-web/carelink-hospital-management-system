const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getMyPrescriptions,
  getPrescriptionById,
  getDoctorPrescriptions
} = require('../controllers/prescriptionController');
const protect = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');

// Doctor — prescription banaye
router.post('/', protect, role('doctor'), createPrescription);

// Patient — apni sari prescriptions dekhe
router.get('/my', protect, role('patient'), getMyPrescriptions);

// Doctor — apne patients ki prescriptions
router.get('/doctor', protect, role('doctor'), getDoctorPrescriptions);

// Single prescription — doctor aur patient dono dekh sakte hain
router.get('/:id', protect, getPrescriptionById);

module.exports = router;