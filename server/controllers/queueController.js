const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');

const getToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
};

const getCurrentTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
};

exports.getTodayQueue = async (req, res) => {
  try {
    const today = getToday();
    const { doctorId } = req.params;
    const queue = await Appointment.find({
      doctorId,
      date: today,
      status: { $in: ['queued', 'in_progress', 'completed'] }
    })
      .populate('patientId', 'name email phone profileImage')
      .sort({ queueNumber: 1 });
    res.json(queue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.confirmAndQueue = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const io = req.app.get('io');
    const today = getToday();
    const currentTime = getCurrentTime();

    const appointment = await Appointment.findById(appointmentId)
      .populate('patientId', 'name email phone')
      .populate('doctorId');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const isToday = appointment.date === today;

    if (isToday) {
      if (appointment.time < currentTime) {
        await Appointment.findByIdAndUpdate(appointmentId, { status: 'cancelled' });
        return res.status(400).json({ message: 'Appointment time has passed — cancelled' });
      }

      const lastQueued = await Appointment.findOne({
        doctorId: appointment.doctorId._id,
        date: today,
        status: { $in: ['queued', 'in_progress', 'completed'] }
      }).sort({ queueNumber: -1 });

      const queueNumber = lastQueued ? lastQueued.queueNumber + 1 : 1;

      const inProgress = await Appointment.findOne({
        doctorId: appointment.doctorId._id,
        date: today,
        status: 'in_progress'
      });

      // Only set in_progress if no other patient is active AND appointment time has reached
      const timeReached = appointment.time <= currentTime;
      const newStatus = (inProgress || !timeReached) ? 'queued' : 'in_progress';

      await Appointment.findByIdAndUpdate(appointmentId, { status: newStatus, queueNumber });

      const updated = await Appointment.findById(appointmentId)
        .populate('patientId', 'name email phone')
        .populate('doctorId');

      const doctorRoom = `doctor_${appointment.doctorId._id}`;
      const patientRoom = `patient_${appointment.patientId._id}`;

      io.to(doctorRoom).emit('queue_updated', {
        type: newStatus === 'in_progress' ? 'NEXT_PATIENT' : 'NEW_PATIENT',
        currentPatient: updated
      });
      io.to(patientRoom).emit('queue_updated', {
        type: newStatus === 'in_progress' ? 'YOUR_TURN' : 'YOUR_STATUS',
        queueNumber, status: newStatus,
        message: newStatus === 'in_progress' ? 'Your turn!' : 'Added to queue'
      });

      return res.json(updated);
    } else {
      await Appointment.findByIdAndUpdate(appointmentId, { status: 'confirmed' });
      const updated = await Appointment.findById(appointmentId)
        .populate('patientId', 'name email phone').populate('doctorId');
      return res.json(updated);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.nextPatient = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const io = req.app.get('io');
    const today = getToday();
    const currentTime = getCurrentTime();

    const current = await Appointment.findById(appointmentId)
      .populate('patientId', 'name email phone')
      .populate('doctorId');

    if (!current) return res.status(404).json({ message: 'Appointment not found' });

    await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });

    // Next patient — must be queued AND time must have reached
    const nextAppointment = await Appointment.findOne({
      doctorId: current.doctorId._id,
      date: today,
      status: 'queued',
      queueNumber: { $gt: current.queueNumber },
      time: { $lte: currentTime }
    })
      .populate('patientId', 'name email phone')
      .sort({ queueNumber: 1 });

    if (nextAppointment) {
      await Appointment.findByIdAndUpdate(nextAppointment._id, { status: 'in_progress' });

      const doctorRoom = `doctor_${current.doctorId._id}`;
      const patientRoom = `patient_${nextAppointment.patientId._id}`;

      io.to(doctorRoom).emit('queue_updated', { type: 'NEXT_PATIENT', currentPatient: nextAppointment });
      io.to(patientRoom).emit('queue_updated', { type: 'YOUR_TURN', message: 'Your turn — go to doctor now' });
    } else {
      io.to(`doctor_${current.doctorId._id}`).emit('queue_updated', { type: 'QUEUE_EMPTY' });
    }

    res.json({ completed: current, next: nextAppointment || null });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updatePatientRecord = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { diagnosis, doctorNotes, labTests, medicines } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId, { diagnosis, doctorNotes, labTests }, { new: true }
    ).populate('patientId', 'name email phone');

    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (medicines && medicines.length > 0) {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (doctor) {
        await Prescription.findOneAndUpdate(
          { appointmentId },
          { patientId: appointment.patientId._id, doctorId: doctor._id, appointmentId, medicines, notes: doctorNotes, date: new Date() },
          { upsert: true, new: true }
        );
      }
    }
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};