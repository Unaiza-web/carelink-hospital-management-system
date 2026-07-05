const express = require('express')
const router = express.Router()
const doctorController = require('../controllers/doctorController')
const { createDoctorByAdmin } = require('../controllers/adminController')
const protect = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')

router.get('/', doctorController.getAllDoctors)
router.get('/:id', doctorController.getDoctorById)
router.post('/', protect, role('admin'), createDoctorByAdmin)
router.put('/:id', protect, role('admin', 'doctor'), doctorController.updateDoctor)
router.delete('/:id', protect, role('admin'), doctorController.deleteDoctor)
router.put('/:id/availability', protect, role('doctor'), doctorController.updateAvailability)

module.exports = router