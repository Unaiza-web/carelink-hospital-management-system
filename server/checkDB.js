const mongoose = require('mongoose');
require('dotenv').config();

// Sab models import karo
require('./models/User');
require('./models/Doctor');
const Appointment = require('./models/Appointment');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const today = '2026-06-29';
  const apts = await Appointment.find({ date: today })
    .populate('patientId', 'name')
    .populate('doctorId', 'name');
  
  console.log('Total today:', apts.length);
  apts.forEach(a => {
    console.log({
      patient: a.patientId?.name,
      doctor: a.doctorId?.name,
      status: a.status,
      queueNumber: a.queueNumber,
      date: a.date,
      time: a.time
    });
  });
  process.exit();
});