const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./models/User')
require('dotenv').config()

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const existing = await User.findOne({ role: 'admin' })
  
  if (existing) {
    console.log('Admin already exists:', existing.email)
    process.exit()
  }

  const hashed = await bcrypt.hash('admin123', 10)
  
  const admin = await User.create({
    name: 'CareLink Admin',
    email: 'admin@carelink.pk',
    phone: '03000000000',
    password: hashed,
    role: 'admin'
  })

  console.log('Admin created successfully!')
  console.log('Email:', admin.email)
  console.log('Password: admin123')
  console.log('Change this password after first login!')
  process.exit()
})