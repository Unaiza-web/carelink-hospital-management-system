import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Doctors from './pages/Doctors'
import DoctorDetail from './pages/DoctorDetail'
import Departments from './pages/Departments'
import About from './pages/About'
import PatientDashboard from './pages/patient/Dashboard'
import PatientAppointments from './pages/patient/Appointments'
import PatientPrescriptions from './pages/patient/Prescriptions'
import PatientProfile from './pages/patient/Profile'
import PatientQueueStatus from './pages/patient/QueueStatus'
import DoctorDashboard from './pages/doctor/Dashboard'
import DoctorAppointments from './pages/doctor/Appointments'
import DoctorPrescriptions from './pages/doctor/Prescriptions'
import DoctorAvailability from './pages/doctor/Availability'
import DoctorQueue from './pages/doctor/Queue'
import AdminDashboard from './pages/admin/Dashboard'
import AdminDoctors from './pages/admin/Doctors'
import AdminAppointments from './pages/admin/Appointments'
import AdminPatients from './pages/admin/Patients'
import AdminDepartments from './pages/admin/Departments'
import AdminQueue from './pages/admin/Queue'
import CareBot from './components/chatbot/CareBot'
import PatientDoctors from './pages/patient/Doctors'

function App() {
  return (
   <Router>
  <Navbar />

  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/doctors" element={<Doctors />} />
    <Route path="/doctors/:id" element={<DoctorDetail />} />
    <Route path="/departments" element={<Departments />} />
    <Route path="/about" element={<About />} />

    <Route path="/patient/dashboard" element={<PatientDashboard />} />
    <Route path="/patient/appointments" element={<PatientAppointments />} />
    <Route path="/patient/prescriptions" element={<PatientPrescriptions />} />
    <Route path="/patient/profile" element={<PatientProfile />} />
    <Route path="/patient/queue" element={<PatientQueueStatus />} />
    <Route path="/patient/doctors" element={<PatientDoctors />} />

    <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
    <Route path="/doctor/appointments" element={<DoctorAppointments />} />
    <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
    <Route path="/doctor/availability" element={<DoctorAvailability />} />
    <Route path="/doctor/queue" element={<DoctorQueue />} />

    <Route path="/admin/dashboard" element={<AdminDashboard />} />
    <Route path="/admin/doctors" element={<AdminDoctors />} />
    <Route path="/admin/appointments" element={<AdminAppointments />} />
    <Route path="/admin/patients" element={<AdminPatients />} />
    <Route path="/admin/departments" element={<AdminDepartments />} />
    <Route path="/admin/queue" element={<AdminQueue />} />
  </Routes>

  {/* AI Chatbot */}
  <CareBot />
</Router>
  )
}

export default App