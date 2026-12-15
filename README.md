# PnH Task Manager

**PnH Task Manager** is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application engineered for **PnH IT Solution** to streamline task delegation, intern progress tracking, daily sprint reporting, and team performance monitoring within a hybrid software development environment.

**Live Application:** https://pnh-task-manager.vercel.app

---

## System Architecture & Tech Stack

The platform follows a decoupled four-tier client-server cloud architecture:

- **Frontend (Presentation Layer):** React (Vite), Tailwind CSS, React Router, Axios — deployed on **Vercel**
- **Backend (Application Layer):** Node.js, Express.js RESTful API, JWT Authentication, Role-Based Access Control (RBAC), bcryptjs — deployed on **Render**
- **Database (Data Layer):** Cloud-hosted **MongoDB Atlas** (`pnh_task_db`) using **Mongoose ODM** with schema-level validation and relational referencing (`Users`, `Tasks`, `ActivityLogs`)
- **Version Control:** Git & GitHub (`frontend/` and `backend/` monorepo structure)

---

## Key Features

### 1. Authentication & Role-Based Access Control (RBAC)
- Secure user registration and login using **JSON Web Tokens (JWT)** and **bcrypt** password hashing.
- Protected route guards enforcing strict separation between **Supervisor / Admin** and **Intern** workspaces.
- User profile management, avatar customization, and secure password updates via the **Settings** module.

### 2. Supervisor / Admin Workspace
- **Task Delegation & Scheduling:** Create, assign, prioritize (*Low*, *Medium*, *High*), and set deadlines for intern tasks.
- **Team & Sprint Monitoring:** Track real-time task completion across *Pending*, *In Progress*, and *Completed* stages.
- **KPI & Performance Analytics:** Evaluate individual intern productivity, overdue tasks, and sprint velocity.

### 3. Intern Workspace
- **Assigned Task Backlog:** View active tasks, descriptions, priority tags, and due dates in a responsive dashboard.
- **Real-Time Status Updates:** Transition task progress dynamically as development milestones are reached.
- **Daily Sprint & Activity Logs:** Submit structured daily work summaries linked to specific tasks and sprint statuses.

---

## Project Structure

```text
pnh-task-manager/
├── backend/                # Node.js & Express REST API
│   ├── config/             # MongoDB Atlas connection setup
│   ├── controllers/        # Auth, Task, User, and ActivityLog business logic
│   ├── middleware/         # JWT verification, RBAC guards, and error handlers
│   ├── models/             # Mongoose schemas (User, Task, ActivityLog)
│   ├── routes/             # RESTful API endpoint definitions
│   └── server.js           # Express application entry point
├── frontend/               # React + Vite Single Page Application
│   ├── src/
│   │   ├── components/     # Reusable UI cards, modals, navbars, and badges
│   │   ├── context/        # Global authentication & role state management
│   │   ├── pages/          # Login, Supervisor Dashboard, Intern Workspace, Settings
│   │   └── utils/          # Axios API client and interceptors
│   └── package.json
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas URI

### 1. Clone the Repository
```bash
git clone [https://github.com/tanvir168634-code/pnh-task-manager.git](https://github.com/tanvir168634-code/pnh-task-manager.git)
cd pnh-task-manager
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` with:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
```
Run the backend server:
```bash
npm start
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

---

## Author
**MD. Tanvir Islam Sarker Tamim**  
Web Development Intern, PnH IT Solution  
Department of Computer Science and Engineering, American International University-Bangladesh (AIUB)
