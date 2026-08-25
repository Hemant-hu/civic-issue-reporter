# Civic Issue Reporter 🏙️

"Civic Issue Reporting System" is a full-stack web platform designed to bridge the communication gap between citizens and municipal authorities. We built a map-based system where citizens can report local issues (such as potholes, broken streetlights, waste management, and water supply disruptions) with live geolocation, address search, and real media attachments (photos and videos), and municipal administrators can manage and update the status of these reports in real-time.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, React Router 7, Leaflet & React-Leaflet, Axios
- **Backend**: Node.js, Express 4, RESTful API architecture
- **Database**: MongoDB with Mongoose ODM
- **Media Storage**: Multer disk storage & Express static serving
- **Authentication**: Secure bcrypt password hashing & JSON Web Tokens (JWT)
- **Geolocation**: OpenStreetMap Nominatim geocoding & reverse geocoding

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017` (or MongoDB Atlas URI configured in `server/.env`)

### 2. Install Dependencies
```bash
npm install
cd server && npm install && cd ..
```

### 3. Seed Database with Initial Data
To populate demo users and sample issues into MongoDB:
```bash
npm run seed
```

### 4. Run Both Backend & Frontend Concurrently
```bash
npm run dev:full
```
- **React Frontend**: [http://localhost:5173](http://localhost:5173)
- **Express Backend API**: [http://localhost:5000/api](http://localhost:5000/api)

---

## 🔑 Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `hemantlad48@gmail.com` | `Hemant@555` |
| **Public Citizen** | `user@example.com` | `password123` |
| **Public Citizen** | `jane@example.com` | `password456` |

*You can also create a new citizen or admin account directly from the **Register** tab on the Login page.*

---

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Authenticate user & return JWT token
- `GET /api/auth/me` - Get current logged-in user profile

### Civic Issues (`/api/issues`)
- `GET /api/issues` - Fetch all reported issues (sorted newest first)
- `GET /api/issues/:id` - Fetch issue details by ID
- `POST /api/issues` - Submit a new civic issue report
- `PATCH /api/issues/:id` - Update status (`Reported`, `In Progress`, `Resolved`)
- `DELETE /api/issues/:id` - Delete an issue report

### Media Uploads (`/api/upload`)
- `POST /api/upload` - Upload image or video file (returns static file URL)
