const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const http = require('http')
const path = require('path')
const { Server } = require('socket.io')

dotenv.config()
const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
})

app.use(cors({ origin: '*' }))
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.set('io', io)

io.on('connection', (socket) => {
  socket.on('join_room', (room) => socket.join(room))
  socket.on('disconnect', () => {})
})

app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/doctors', require('./routes/doctorRoutes'))
app.use('/api/appointments', require('./routes/appointmentRoutes'))
app.use('/api/departments', require('./routes/departmentRoutes'))
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'))
app.use('/api/queue', require('./routes/queueRoutes'))
app.use('/api/chat', require('./routes/chatRoutes'))

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err))

const PORT = process.env.PORT || 5000
server.listen(PORT, () => console.log(`Server running on port ${PORT}`))