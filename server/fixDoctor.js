const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected...');

  // Sab doctor role wale users nikalo
  const doctorUsers = await User.find({ role: 'doctor' });
  console.log(`Found ${doctorUsers.length} doctor users`);

  for (const user of doctorUsers) {
    // Check karo doctors collection mein hai ya nahi
    const existing = await Doctor.findOne({ userId: user._id });
    if (!existing) {
      await Doctor.create({
        userId: user._id,
        name: user.name,
        qualification: 'MBBS',
        specialization: 'General Physician',
        experience: 5,
        fee: 1500,
        isActive: true,
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        ]
      });
      console.log(`Doctor profile created for: ${user.name}`);
    } else {
      console.log(`Already exists: ${user.name}`);
    }
  }

  console.log('Done!');
  process.exit();
});