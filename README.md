# TaskFlow – Personal To-Do Application

TaskFlow is a personal task management application built as part of the GetFly Technologies internship development assignment.

The application allows users to create an account, manage their daily tasks, track their progress and organize tasks based on priority and due dates.

Each user has a separate account, and tasks are private to the user who created them.

## Features

### User Authentication
- User registration and login.
- JWT-based authentication.
- Protected application routes.
- Logout functionality.
- Session restoration after refreshing the page.

### Task Management
- Create, view, update and delete tasks.
- Mark tasks as completed or reopen them.
- Add a title and description.
- Set task priority: Low, Medium or High.
- Set a due date and time.

### Dashboard
- View total, pending and completed tasks.
- Track overdue and upcoming tasks.
- View recently created tasks.
- Search and filter tasks.

### Weekly Board
- View tasks organized from Monday to Sunday.
- Navigate between weeks.
- View task priority and completion status.
- Access tasks without due dates separately.

### Calendar
- View tasks in a monthly calendar.
- Navigate between months.
- Select a date to view its tasks.
- Create and edit tasks from the calendar.

### Profile and Settings
- View and update profile information.
- Change account password.
- Password validation and error handling.

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript (ES6+)
- React Router DOM
- Axios
- Context API
- Tailwind CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- CORS

## Project Structure

```text
todo_list/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── assets/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   └── validators/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd todo_list
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Add the following environment variables:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using the provided `.env.example` as a reference.

Configure the frontend API URL according to the existing client configuration.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get authenticated user |
| GET | `/api/tasks` | Get personal tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| PATCH | `/api/tasks/:id/complete` | Complete a task |
| PATCH | `/api/tasks/:id/reopen` | Reopen a task |
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PATCH | `/api/users/change-password` | Change password |

## Authentication and User Privacy

TaskFlow uses JSON Web Tokens (JWT) to authenticate users.

After successful login, the application uses the authentication token when making protected API requests.

Each task is associated with its owner through a user reference in the database.

The backend checks the authenticated user's ID before allowing access to a task. Users cannot view, update, complete or delete tasks belonging to another account.

Passwords are hashed using bcryptjs before being stored in MongoDB.

There is no admin account, task sharing or task assignment functionality.

## Testing

The following checks were performed during development:

- Frontend ESLint check.
- Frontend production build.
- Backend API integration testing.
- Authentication and protected route checks.
- Task CRUD operations.
- Task filtering and date handling.
- Profile and password update operations.
- Cross-account task access checks.

The final development verification included 49 successful API integration assertions.

Note: These checks do not replace manual browser testing.

## Screenshots

Screenshots of the completed application can be added here.

Suggested screenshots:

- Login page
- Registration page
- Dashboard
- My Tasks page
- Weekly Board
- Calendar
- Profile page
- Settings page

Add actual screenshots to a `docs/screenshots/` folder and link them here.

## Environment Variables

Do not upload your actual `.env` files to GitHub.

Use `.env.example` files to document the required environment variables. Keep MongoDB credentials and JWT secrets private.

## Author

Developed as part of the GetFly Technologies Personal To-Do App internship assignment.

**Project:** TaskFlow – Personal To-Do Application

**Technologies:** React.js, Node.js, Express.js and MongoDB
