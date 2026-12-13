# 🚀 TaskFlow – Task Management Application

TaskFlow is a full-stack task management application built using the MERN stack. It helps users organize, manage, track, and prioritize their daily tasks through a clean and responsive dashboard.

## 🌐 Live Demo

- **Frontend:** https://task-flow-frontend-ivory.vercel.app
- **Backend:** https://task-flow-backend-ra8l.onrender.com
- **GitHub Repository:** https://github.com/nikhilmehta187/Task-Flow

## ✨ Features

### 🔐 Authentication
- User Registration
- User Login
- Password hashing using bcrypt
- JWT-based authentication
- Protected routes
- Automatic login after registration
- Logout functionality

### 📋 Task Management
- Create new tasks
- View all tasks
- Update existing tasks
- Delete tasks
- User-specific task management
- Task status management:
  - Todo
  - In Progress
  - Completed
- Task priority:
  - Low
  - Medium
  - High
- Optional task description and due date

### 🔎 Search & Filters
- Search tasks by title
- Filter by status
- Filter by priority
- Combined search and filtering
- Pagination
- Sort tasks by creation date

### 📊 Dashboard
- Total tasks statistics
- Completed tasks statistics
- Pending tasks statistics
- In-progress task statistics
- Task completion progress indicator
- Dashboard charts

### ⭐ Bonus Features
- Debounced search
- Toast notifications
- Loading skeletons
- Delete confirmation dialog
- Task sorting
- Priority filtering
- Progress indicator
- Dashboard charts

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- dotenv

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- Version Control: Git & GitHub

## 📁 Project Structure

```text
Task-Flow/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/nikhilmehta187/Task-Flow.git
```

```bash
cd Task-Flow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔗 API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get logged-in user |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get all user tasks |
| GET | `/api/tasks/:id` | Get a specific task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

**Note:** Protected APIs require a valid JWT token in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🔒 Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Protected backend routes.
- Users can access only their own tasks.
- Environment variables are used for sensitive configuration.
- `.env` files are excluded from Git.

## 🚀 Deployment

The application is deployed using:

- **Vercel:** React frontend hosting.
- **Render:** Node.js and Express backend hosting.
- **MongoDB Atlas:** Cloud database.

## 👨‍💻 Author

**Nikhil Mehta**

Full Stack Developer | MERN Stack

GitHub: https://github.com/nikhilmehta187

---

⭐ If you like this project, feel free to explore the repository!