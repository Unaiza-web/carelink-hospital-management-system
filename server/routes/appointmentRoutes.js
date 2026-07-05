const express = require('express')
const router = express.Router()
const {
  bookAppointment,
  getAvailableSlots,
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
  getMyAppointments,
  cleanupPastAppointments
} = require('../controllers/appointmentController')
const protect = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')

router.get('/slots', getAvailableSlots)
router.get('/my', protect, role('patient'), getMyAppointments)
router.post('/', protect, role('patient'), bookAppointment)
router.get('/', protect, role('admin', 'doctor'), getAllAppointments)
router.get('/:id', protect, getAppointmentById)
router.put('/:id/status', protect, role('doctor', 'admin'), updateAppointmentStatus)
router.put('/:id/cancel', protect, role('patient'), cancelAppointment)
router.post('/cleanup', protect, role('admin'), cleanupPastAppointments)

module.exports = router