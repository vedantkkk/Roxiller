# ⭐ Store Rating Web Application

A full-stack web application that allows users to browse registered stores, submit ratings (1–5), and access role-based dashboards. The application implements a **single unified authentication system** supporting three roles:

- 👨‍💼 System Administrator
- 👤 Normal User
- 🏪 Store Owner

The application is built with a modern **React + Express + MySQL** stack and features a responsive dark glassmorphic user interface.

---

# 🚀 Features

## 👨‍💼 System Administrator
- Secure JWT-based login
- Dashboard with platform statistics
- Add new Stores
- Add Store Owners
- View all registered Users
- View all Stores
- Search and Sort Users & Stores
- Manage platform data

## 👤 Normal User
- User Registration & Login
- Browse all Stores
- Search Stores
- Submit Ratings (1–5)
- Update existing Ratings
- View Profile
- Update Password

## 🏪 Store Owner
- Secure Login
- View users who rated the store
- View Average Rating
- View Total Ratings
- Update Password

---

# 🛠️ Tech Stack

### Frontend
- React.js (Vite)
- CSS3
- Responsive UI
- Context API

### Backend
- Node.js
- Express.js
- JWT Authentication
- bcrypt Password Hashing

### Database
- MySQL
- Relational Schema
- Foreign Keys
- Composite Indexes
- Connection Pool (mysql2)

---

# 📁 Project Structure

```text
roxiller/
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── db.js
│   ├── init-db.js
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
├── screenshots/
│   ├── admin.png
│   ├── login.png
│   ├── owner.png
│   ├── signin.png
│   └── user.png
│
├── package.json
└── README.md
```

---

# 🚀 Setup & Startup Instructions

## 1. Prerequisites

Install:

- Node.js (v16+)
- MySQL Server (v8+)

---

## 2. Configure Environment Variables

Create a `.env` file inside the `backend` folder (or copy `env.example`).

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD="your_mysql_password"
DB_NAME=store_rating_db
DB_PORT=3306
JWT_SECRET=your_secret_key
```

> If your password contains special characters like `#`, wrap it in double quotes.

---

## 3. Install Dependencies

From the root directory:

```bash
npm run install-all
```

Or install manually:

```bash
npm install

cd backend
npm install

cd ../frontend
npm install

cd ..
```

---

## 4. Initialize Database

```bash
npm run init-db
```

This command will:

- Create the database
- Create all required tables
- Seed the default administrator account

---

## 5. Run the Application

```bash
npm run dev
```

---

# 🌐 Application URLs

Frontend

```
http://localhost:5173
```

Backend

```
http://localhost:5000
```

---

# 🔑 Default Credentials

## System Administrator

Email

```
admin@store-rating.com
```

Password

```
AdminPass123!
```

---

## Normal User

Click **Create Account** from the login page.

Validation Rules:

- Name: 20–60 characters
- Password: Minimum 8 characters
- At least one uppercase letter
- At least one special character

---

## Store Owner

1. Login as Administrator.
2. Add a new Store.
3. Create Store Owner credentials.
4. Login using Store Email & Owner Password.

---

# 📡 API Overview

## Authentication

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PUT  /api/auth/update-password
```

## Stores

```
GET  /api/stores
POST /api/stores
PUT  /api/stores/:id
```

## Ratings

```
POST /api/ratings
PUT  /api/ratings/:id
GET  /api/ratings
```

---

# 🔒 Security Features

- JWT Authentication
- bcrypt Password Hashing
- Role-Based Authorization
- Input Validation
- SQL Injection Protection (Parameterized Queries)
- Protected REST APIs

---

# 📸 Screenshots

### 🔑 Authentication Pages

#### Sign In / Login Page
![Login](screenshots/login.png)

#### Sign Up / Register Page
![Sign In](screenshots/signin.png)

### 📊 Dashboards

#### 👨‍💼 System Administrator Dashboard
![Admin Dashboard](screenshots/admin.png)

#### 🏪 Store Owner Dashboard
![Store Owner Dashboard](screenshots/owner.png)

#### 👤 Normal User Dashboard
![Normal User Dashboard](screenshots/user.png)

---

# 📈 Future Improvements

- Email Verification
- Forgot Password
- Pagination
- Docker Support
- Unit Testing
- CI/CD Pipeline
- Analytics Dashboard

---

# 👨‍💻 Author

**Vedant Kute**

GitHub: https://github.com/vedantkkk

