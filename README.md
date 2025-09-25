# Auth Project

This project includes a backend (Express + MongoDB) and a frontend (React) for authentication with Signup, Login, Forgot Password, and Reset Password functionalities.

## Features
- Signup with unique email (hashed password in DB).
- JWT-based login.
- Fetch user details with JWT token.
- Forgot password with reset password link sent via email.
- Reset password link valid for 5 minutes.
- Reset password page (React) with New Password & Confirm Password form.

## Setup

### Backend
1. Navigate to backend folder:
   ```bash
   cd backend
   npm install
   ```
2. Create `.env` file inside `backend/` with:
   ```env
   MONGO_URI=mongodb://localhost:27017/authdb
   JWT_SECRET=your_jwt_secret
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   CLIENT_URL=http://localhost:3000
   ```
3. Run backend server:
   ```bash
   npm start
   ```

### Frontend
1. Navigate to client folder:
   ```bash
   cd client
   npm install
   ```
2. Run frontend:
   ```bash
   npm start
   ```

## Postman Collection
To test APIs with Postman:
1. Download the collection file: `auth_api_postman_collection.json`.
2. Open Postman → Import → Select the JSON file.
3. Use requests for Signup, Login, Get User, Forgot Password, and Reset Password.

## Flow
1. Signup a new user.
2. Login and get JWT token.
3. Use JWT token to fetch user details.
4. Trigger "Forgot Password" → Check email → Reset link valid for 5 minutes.
5. Open reset link → Enter new password → Submit.
6. Login again with new password.

---
✅ Clean code structure with secure password handling (bcrypt).  
✅ Postman collection included for easy testing.
