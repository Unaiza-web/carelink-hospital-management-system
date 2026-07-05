const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const generateSlots = require('../utils/slotGenerator');

const getToday = () => new Date().toISOString().split('T')[0];

const getCurrentTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

exports.getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date required' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    const dayAvailability = doctor.availability.find(a => a.day === dayName && a.isAvailable);

    if (!dayAvailability) {
      return res.json({ availableSlots: [], message: 'Doctor is off on this day' });
    }

    const allSlots = generateSlots(dayAvailability.startTime, dayAvailability.endTime);

    const booked = await Appointment.find({
      doctorId,
      date,
      status: { $in: ['pending', 'confirmed', 'queued', 'in_progress'] }
    }).select('time');

    const bookedTimes = booked.map(a => a.time);

    let availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

    // Agar aaj ki date hai toh past slots filter karo
    if (date === getToday()) {
      const currentTime = getCurrentTime();
      availableSlots = availableSlots.filter(slot => slot > currentTime);
    }

    res.json({ availableSlots, bookedSlots: bookedTimes, date, dayName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, notes } = req.body;
    const patientId = req.user._id;

    const existing = await Appointment.findOne({
      doctorId, date, time,
      status: { $in: ['pending', 'confirmed', 'queued', 'in_progress'] }
    });

    if (existing) {
      return res.status(400).json({ message: 'This slot is already booked' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
    const dayAvail = doctor.availability.find(a => a.day === dayName && a.isAvailable);
    if (!dayAvail) {
      return res.status(400).json({ message: 'Doctor is not available on this day' });
    }

    const allSlots = generateSlots(dayAvail.startTime, dayAvail.endTime);
    if (!allSlots.includes(time)) {
      return res.status(400).json({ message: 'Invalid time slot' });
    }

    // Past time slot booking block karo
    if (date === getToday() && time <= getCurrentTime()) {
      return res.status(400).json({ message: 'Cannot book a past time slot' });
    }

    const appointment = await Appointment.create({
      patientId, doctorId, date, time, notes,
      fee: doctor.fee,
      status: 'pending'
    });

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('doctorId', 'name specialization image fee')
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllAppointments = async (req, res) => {
  try {
    const { status, doctorId, date } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (date) filter.date = date;

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (doctor) filter.doctorId = doctor._id;
    } else if (doctorId) {
      filter.doctorId = doctorId;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, time: 1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization fee');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: req.user._id
    });
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Completed appointment cannot be cancelled' });
    }
    appointment.status = 'cancelled';
    await appointment.save();
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cleanupPastAppointments = async (req, res) => {
  try {
    const today = getToday();
    const currentTime = getCurrentTime();

    // Purani dates — sab cancel
    const pastCancelled = await Appointment.updateMany(
      {
        date: { $lt: today },
        status: { $in: ['pending', 'confirmed', 'queued', 'in_progress'] }
      },
      { status: 'cancelled' }
    );

    // Aaj ki purani slots — cancel
    const todayCancelled = await Appointment.updateMany(
      {
        date: today,
        time: { $lt: currentTime },
        status: { $in: ['pending', 'confirmed', 'queued'] }
      },
      { status: 'cancelled' }
    );

    const total = pastCancelled.modifiedCount + todayCancelled.modifiedCount;
    res.json({ message: `${total} appointments cleaned up` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};