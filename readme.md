 MERN Help Desk Ticketing System
A simple, modern ticketing system built with the MERN stack (MongoDB, Express, React, Node) and Vite. Users can register, create tickets, and respond to queries. Admins manage all tickets and update statuses.

✨ Features
🔐 JWT authentication (register / login)

👤 Two roles: user (own tickets) and admin (full access)

📝 Create tickets with title, description, and priority (Low/Medium/High)

📊 Dashboard with statistics and recent tickets

✉️ Add responses to tickets

🎨 Clean, responsive UI with glass‑morphism and gradients

🗄️ Auto‑seed default admin/user on server start

🛠️ Tech Stack
Frontend	Backend	Database
React 18	Node.js + Express	MongoDB (Atlas)
Vite	JWT + bcryptjs	Mongoose
React Router		
⚙️ Installation & Setup
Prerequisites
Node.js (v16+)

MongoDB Atlas account (or local MongoDB)

Backend
bash
cd backend
npm install
Create a .env file:

env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
Frontend
bash
cd frontend
npm install
▶️ Running the App
Start backend (terminal 1):

bash
cd backend
npm run dev
Start frontend (terminal 2):

bash
cd frontend
npm run dev
Open http://localhost:5173

🔑 Default Credentials
Role	Email	Password
Admin	admin@demo.com	admin123
User	user@demo.com	user123
These are automatically created on first server start.

🌱 Seeding the Database
To populate with sample users and tickets, run:

bash
cd backend
node seed.js
This clears all data and inserts 4 users + ~12 tickets with responses.

📁 Project Structure
text
helpdesk/
├── backend/
│   ├── models/         # User & Ticket schemas
│   ├── routes/         # Auth & Ticket routes
│   ├── middleware/     # JWT auth & admin guard
│   ├── seed.js         # Database seeder
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/ # Login, Register, Dashboard, etc.
    │   ├── context/    # Auth context
    │   └── App.jsx
    └── vite.config.js