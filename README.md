# Developer Productivity Hub (MERN Stack Edition) 🚀

> A full-featured Developer Operating System built with the **MERN Stack** (MongoDB, Express.js, React, Node.js) to organize developer workflows, track daily habits, manage learning goals, and visualize live GitHub & LeetCode analytics.

---

## 🏗️ Architecture Overview

The project has been converted from a monolithic Next.js app into a clean, decoupled **MERN Stack** architecture:

```
developer-productivity-hub/
├── package.json              # Root orchestrator with concurrent dev commands
├── server/                   # Express.js + Node.js REST API Backend
│   ├── src/
│   │   ├── config/           # Database connection (Mongoose / MongoDB)
│   │   ├── controllers/      # REST API route controllers
│   │   │   ├── authController.ts
│   │   │   ├── taskController.ts
│   │   │   ├── habitController.ts
│   │   │   ├── goalController.ts
│   │   │   ├── learningController.ts
│   │   │   ├── userController.ts
│   │   │   ├── githubController.ts
│   │   │   ├── leetcodeController.ts
│   │   │   └── newsController.ts
│   │   ├── middleware/       # JWT Auth protection & Centralized Error Handler
│   │   ├── models/           # Mongoose Data Models
│   │   │   ├── User.ts
│   │   │   ├── Task.ts
│   │   │   ├── Habit.ts
│   │   │   ├── Goal.ts
│   │   │   ├── LearningGoal.ts
│   │   │   └── UserSettings.ts
│   │   ├── routes/           # Express router endpoints
│   │   └── server.ts         # Express server bootstrap & middleware
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── client/                   # React + Vite + Tailwind CSS Frontend SPA
    ├── src/
    │   ├── api/              # Axios API client with JWT Bearer interceptor
    │   ├── components/       # Layout (Navbar, Sidebar, CommandPalette) & UI
    │   ├── context/          # React Auth Context (Login, Register, Demo mode)
    │   ├── features/         # Modular feature components (Tasks, Habits, Goals, etc.)
    │   ├── pages/            # Page Views (Dashboard, Tasks, Habits, GitHub, etc.)
    │   ├── stores/           # Zustand UI Store (Theme, Sidebar, Command Palette)
    │   ├── App.tsx           # React Router DOM routing & protected routes
    │   └── main.tsx          # React 19 entry point
    ├── vite.config.ts        # Vite configuration with API reverse proxy
    ├── package.json
    └── tsconfig.json
```

---

## ✨ Features

- **📊 Comprehensive Dashboard**: Real-time productivity score calculation, weekly interactive trend area chart (Recharts), and quick status cards.
- **📋 Daily Task Planner**: Create, filter (All / Pending / Completed), categorize (`Coding`, `Learning`, `Work`, `Personal`), prioritize (`High`, `Medium`, `Low`), and complete tasks.
- **🔥 Habit & Streak Tracker**: Daily check-ins, automatic streak calculation, and daily completion toggle.
- **🎯 Goals System**: Weekly and monthly milestones with quick progress increment buttons (`+10%`, `+25%`) and completion badges.
- **📚 Learning Tracker**: Track technical reading, certifications, and courses with target dates and status (`Not Started`, `In Progress`, `Completed`).
- **🐙 GitHub Integration**: Connect any public GitHub username to view followers, repositories, stars, and language breakdown.
- **⚡ LeetCode Analytics**: Real-time challenge breakdown (`Easy`, `Medium`, `Hard`), acceptance rates, global rank, and contribution points.
- **📰 Dev.to News Feed**: Searchable developer news feed with tags, reactions, and estimated reading times.
- **⌨️ Command Palette (`Ctrl+K` / `Cmd+K`)**: Rapid keyboard-driven navigation across all views.
- **🌓 Dark / Light Mode**: Tailored themes with fluid transitions and persistent preference.
- **🔐 JWT Authentication**: Token-based authentication, user registration, credential login, and 1-Click Instant Demo login.

---

## 🔌 API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new developer account |
| `POST` | `/api/auth/login` | Authenticate with email/password |
| `POST` | `/api/auth/demo` | 1-Click instant demo login |
| `GET` | `/api/auth/me` | Fetch authenticated user |

### Tasks (`/api/tasks`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | Get all tasks for current user |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update task or toggle completion |
| `DELETE` | `/api/tasks/:id` | Delete task |

### Habits (`/api/habits`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/habits` | Get all habits |
| `POST` | `/api/habits` | Create a habit |
| `PATCH`| `/api/habits/:id/toggle` | Toggle completion for today & update streak |
| `DELETE`| `/api/habits/:id` | Delete habit |

### Goals (`/api/goals`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/goals` | Get all goals |
| `POST` | `/api/goals` | Create a goal |
| `PATCH`| `/api/goals/:id/progress` | Update goal progress % |
| `DELETE`| `/api/goals/:id` | Delete goal |

### Learning Goals (`/api/learning`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/learning` | Get learning goals |
| `POST` | `/api/learning` | Create learning goal |
| `PATCH`| `/api/learning/:id/progress` | Update learning progress % |
| `DELETE`| `/api/learning/:id` | Delete learning goal |

### User Integrations & Settings (`/api/user`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/user/profile` | Get user profile and preferences |
| `PUT` | `/api/user/integrations` | Link GitHub / LeetCode usernames |
| `PUT` | `/api/user/settings` | Update theme and notification preferences |

### External Proxy Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/github/profile/:username` | Proxy GitHub user profile |
| `GET` | `/api/github/repos/:username` | Proxy GitHub top repositories |
| `GET` | `/api/leetcode/stats/:username` | Proxy LeetCode challenge statistics |
| `GET` | `/api/news` | Proxy top articles from Dev.to |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** v18+ (tested on v24)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

### 1. Install Dependencies
Run the install command from the root directory:
```bash
npm run install:all
```
*(Or install in both `server` and `client` folders via `cd server && npm install && cd ../client && npm install`)*

### 2. Configure Environment Variables
Inside `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/developer-productivity-hub
JWT_SECRET=super_secret_developer_hub_jwt_key_2026
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Run Development Servers
To run both backend Express server and frontend React client concurrently:
```bash
npm run dev
```

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Backend API Server**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🛠️ Production Build
```bash
# Build both frontend and backend
npm run build

# Start production server
npm run start
```
