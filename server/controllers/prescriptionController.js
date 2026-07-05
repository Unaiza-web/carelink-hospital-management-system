const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @route POST /api/prescriptions  (doctor)
exports.createPrescription = async (req, res) => {
  try {
    const { patientId, appointmentId, medicines, notes } = req.body;

    // Doctor ka record nikalo
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    // Appointment exist karti hai?
    if (appointmentId) {
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment) {
        return res.status(404).json({ message: 'Appointment not found' });
      }

      // Appointment complete honi chahiye
      if (appointment.status !== 'completed') {
        return res.status(400).json({ message: 'Prescription sirf completed appointment ke liye ban sakti hai' });
      }
    }

    // Medicines validate karo
    if (!medicines || medicines.length === 0) {
      return res.status(400).json({ message: 'Kam se kam ek medicine add karein' });
    }

    const prescription = await Prescription.create({
      patientId,
      doctorId: doctor._id,
      appointmentId,
      medicines,
      notes
    });

    const populated = await prescription.populate([
      { path: 'patientId', select: 'name email phone' },
      { path: 'doctorId', select: 'name specialization qualification' }
    ]);

    res.status(201).json(populated);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/prescriptions/my  (patient)
exports.getMyPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.user._id })
      .populate('doctorId', 'name specialization image')
      .populate('appointmentId', 'date time')
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/prescriptions/doctor  (doctor)
exports.getDoctorPrescriptions = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    const prescriptions = await Prescription.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone')
      .populate('appointmentId', 'date time')
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/prescriptions/:id  (doctor + patient)
exports.getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization qualification')
      .populate('appointmentId', 'date time status');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Sirf apni prescription dekh sakta hai patient
    if (
      req.user.role === 'patient' &&
      prescription.patientId._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(prescription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};