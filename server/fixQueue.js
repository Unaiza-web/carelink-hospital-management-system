const mongoose = require('mongoose');
require('dotenv').config();
require('./models/User');
require('./models/Doctor');
const Appointment = require('./models/Appointment');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const today = '2026-06-29';
  
  const apts = await Appointment.find({ 
    date: today, 
    status: 'confirmed' 
  }).sort({ createdAt: 1 });

  console.log(`Fixing ${apts.length} appointments...`);

  for (let i = 0; i < apts.length; i++) {
    const status = i === 0 ? 'in_progress' : 'queued';
    await Appointment.findByIdAndUpdate(apts[i]._id, {
      status,
      queueNumber: i + 1
    });
    console.log(`${apts[i]._id} → ${status}, queue #${i + 1}`);
  }

  console.log('Done!');
  process.exit();
});