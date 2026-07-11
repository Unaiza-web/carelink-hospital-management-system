# CareLink - Hospital Management System

CareLink is a full-stack Hospital Management System built using the **MERN Stack**. It provides a modern platform for managing hospital operations, including appointment scheduling, patient records, doctor management, queue management, and an AI-powered CareBot.



## 🚀 Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js

### Database
- MongoDB
- Mongoose

### Authentication
- JSON Web Token (JWT)
- bcrypt



## ✨ Features

### 👨‍💼 Admin Panel
- Dashboard with analytics
- Manage doctors
- Manage patients
- Manage appointments
- Queue management
- View system statistics

### 👨‍⚕️ Doctor Panel
- View assigned appointments
- Manage patient information
- Update appointment status

### 👤 Patient Panel
- Register & Login
- Book appointments
- View appointment history
- Update profile

### 🤖 CareBot
- Interactive healthcare assistant
- Helps users navigate hospital services
- Answers common healthcare queries



## 📁 Folder Structure


carelink-hospital-management-system/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── package.json
│
└── README.md




## ⚙️ Installation

### Clone Repository

bash
git clone https://github.com/unaiza-tahir/carelink-hospital-management-system.git


### Install Dependencies

Backend

bash
cd server
npm install


Frontend

bash
cd ../client
npm install




## 🔐 Environment Variables

Create a `.env` file inside the **server** directory.

env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key



## ▶️ Run the Project

### Start Backend

bash
cd server
npm run dev

### Start Frontend

bash
cd client
npm run dev


## 🔮 Future Enhancements

- Online payment gateway
- Video consultation
- Email notifications
- SMS reminders
- Medical reports upload
- Prescription management
- Real-time notifications

