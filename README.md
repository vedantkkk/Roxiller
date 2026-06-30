# Store Rating Web Application

A full-stack web application that allows users to view registered stores, submit ratings (1–5), and view analytical dashboards. It implements a single, unified login system supporting three distinct roles: **System Administrator**, **Normal User**, and **Store Owner**, styled with a dark glassmorphic user interface.

---

## 🛠️ Tech Stack
*   **Frontend**: React.js (built with Vite), CSS variables, responsive design, custom sorting tables, and context-based state.
*   **Backend**: Node.js, Express.js REST API, JSON Web Token (JWT) stateless auth, and Bcrypt password hashing.
*   **Database**: MySQL (structured relational tables, check constraints, composite unique indexing, and cascade deletes).

---

## 📁 Project Structure
```text
roxiller/
├── backend/                  # Node.js + Express API
│   ├── middleware/           # JWT and Role Guards middleware
│   ├── routes/               # Modular API routes (Auth, Admin, User, Owner)
│   ├── utils/                # Server-side validation helpers
│   ├── db.js                 # MySQL pool connection
│   ├── init-db.js            # SQL Schema creation & Admin seeding script
│   └── server.js             # Express application entry point
├── frontend/                 # React.js SPA (Vite)
│   ├── src/
│   │   ├── components/       # Reusable components (Navbar, SortableTable)
│   │   ├── context/          # Toast Notifications context API
│   │   ├── pages/            # View pages (Login, Register, Dashboards)
│   │   ├── utils/            # Axios/Fetch API networking utility
│   │   ├── App.jsx           # Core app state & router
│   │   └── index.css         # Styling system
│   └── package.json
├── package.json              # Workspace root runner (concurrent runs)
└── README.md                 # Setup & project manual
```

---

## 🚀 Setup & Startup Instructions

Follow these 5 steps to configure and run the project inside VS Code, WebStorm, or any IDE:

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16.0 or higher)
*   [MySQL Server](https://dev.mysql.com/downloads/mysql/) (v8.0 or higher)

### 2. Configure Environment Variables
1. Navigate to the `backend/` folder.
2. Locate the `.env` file (created automatically from `env.example`).
3. Set your local database credentials:
    ```env
    PORT=5000
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD="your_mysql_password"
    DB_NAME=store_rating_db
    DB_PORT=3306
    JWT_SECRET=super_secret_jwt_key_123_abc_xyz
    ```
    *Note: If your database password contains special characters (like `#`), wrap it in double quotes.*

### 3. Install All Dependencies
From the **root workspace directory** (where this `README.md` is located), run the installation command:
```bash
npm run install-all
```
This automatically installs node modules for the backend, frontend, and the root concurrently.

### 4. Initialize Database & Seed Administrator
Run the schema setup command from the **root directory** to create tables and seed the default administrator account:
```bash
npm run init-db
```

### 5. Run the Application
Start both the Express API and Vite React server concurrently with a single command from the **root directory**:
```bash
npm run dev
```

*   **Frontend Client**: `http://localhost:5173/`
*   **Backend REST API**: `http://localhost:5000/`

---

## 🔑 Default Credentials

### A. Seeded System Administrator Account
*   **Email**: `admin@store-rating.com`
*   **Password**: `AdminPass123!`
*   **Name**: `System Administrator User`

### B. Registering a Normal User
*   Click **"Create an account"** on the login page to sign up.
*   *Validation limits apply: name must be between 20-60 characters, password must contain 1 uppercase letter and 1 special character.*

### C. Adding a Store / Store Owner Account
*   Log in as the **System Administrator**.
*   Click **"Add New Store"**. Fill out the Store Name (Min 20 characters), Store Email, Store Address, Owner Name, and Owner Password.
*   Once saved, log out and log in using the **Store Email** and the **Owner Password** to access the Store Owner dashboard.
