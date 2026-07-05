const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'queued', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  queueNumber: { type: Number, default: null },
  notes: { type: String, default: '' },
  fee: { type: Number },
  diagnosis: { type: String, default: '' },
  doctorNotes: { type: String, default: '' },
  labTests: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);