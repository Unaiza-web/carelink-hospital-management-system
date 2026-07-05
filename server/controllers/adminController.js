const User = require('../models/User')
const Doctor = require('../models/Doctor')
const bcrypt = require('bcryptjs')

exports.createDoctorByAdmin = async (req, res) => {
  try {
    const { name, email, phone, password, qualification, specialization, experience, fee, about, image } = req.body

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Name, email, password and specialization are required' })
    }

    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered' })

    const hashed = await bcrypt.hash(password, 10)

    const user = await User.create({ name, email, phone, password: hashed, role: 'doctor' })

    const doctor = await Doctor.create({
      userId: user._id,
      name,
      qualification: qualification || 'MBBS',
      specialization,
      experience: Number(experience) || 0,
      fee: Number(fee) || 0,
      about: about || '',
      image: image || '',
      isActive: true,
      availability: [
        { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        { day: 'Tuesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        { day: 'Thursday', startTime: '09:00', endTime: '17:00', isAvailable: true },
        { day: 'Friday', startTime: '09:00', endTime: '17:00', isAvailable: true },
      ]
    })

    res.status(201).json({ message: 'Doctor created', credentials: { email, password }, doctor })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}