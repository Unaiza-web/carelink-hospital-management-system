const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  day: { type: String },        // e.g. "Monday"
  startTime: { type: String },  // e.g. "09:00"
  endTime: { type: String },    // e.g. "17:00"
  isAvailable: { type: Boolean, default: true }
});

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  qualification: { type: String, required: true },
  specialization: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  experience: { type: Number, required: true },
  fee: { type: Number, required: true },
  about: { type: String },
  image: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  availability: [availabilitySchema],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);