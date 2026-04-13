# Vibe Music - Full Setup Guide

## Overview
Vibe Music is a modern music player with user authentication, favorites management, playlist creation, and queue management.

## Project Structure
```
Vibe Music/
├── Backend/
│   ├── server.js
│   ├── package.json
│   ├── .env (create from .env.example)
│   └── src/
│       ├── models.js/
│       │   ├── User.js
│       │   └── Playlist.js
│       ├── middleware.js/
│       │   └── auth.js
│       ├── controllers.js/
│       │   └── userController.js
│       └── routes.js/
│           └── userRoutes.js
└── Frontend/
    ├── index.html
    ├── auth.html
    └── assets/
        ├── css/
        │   └── styles.css
        └── js/
            ├── app.js
            ├── auth.js
            ├── auth-integration.js
            ├── functions.js
            └── saavn-search.js
```

## Backend Setup

### 1. Install Dependencies
```bash
cd Backend
npm install
```

### Required Packages:
- `express` - Web framework
- `cors` - Cross-Origin Resource Sharing
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `dotenv` - Environment variables
- `nodemon` - Auto-reload (dev dependency)

### 2. Create .env File
Copy `.env.example` to `.env` and update with your values:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vibe-music
JWT_SECRET=your-secret-key-here
CORS_ORIGIN=http://localhost:3000
```

### 3. MongoDB Setup
- Install MongoDB locally OR use MongoDB Atlas (cloud)
- If using local MongoDB, ensure mongod service is running
- MongoDB will create the database automatically

### 4. Run Backend Server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

Server will run on `http://localhost:5000`

## Frontend Setup

### 1. Update API URL (if needed)
In `assets/js/auth-integration.js`, update API_URL if backend runs on different port:
```javascript
const API_URL = 'http://localhost:5000/api/user';
```

### 2. Serve Frontend
Option A - Using Python:
```bash
cd Frontend
python -m http.server 8000
```

Option B - Using Node.js (http-server):
```bash
npm install -g http-server
cd Frontend
http-server
```

Option C - Using VS Code Live Server Extension

Frontend will run on `http://localhost:8000` or `http://localhost:5500` (Live Server)

## Features Implemented

### Authentication
- ✅ User Registration
- ✅ User Login
- ✅ JWT Token Management
- ✅ Protected Routes

### User Features
- ✅ Add/Remove Favorites
- ✅ View Favorites List
- ✅ Queue Management (Add/Get/Clear)
- ✅ Create Playlists
- ✅ Add/Remove Songs from Playlists
- ✅ Delete Playlists
- ✅ User Profile

## API Endpoints

### Authentication
- `POST /api/user/auth/register` - Register new user
- `POST /api/user/auth/login` - Login user
- `GET /api/user/auth/me` - Get current user (Protected)

### Favorites
- `POST /api/user/favorites/add` - Add song to favorites (Protected)
- `DELETE /api/user/favorites/:songId` - Remove from favorites (Protected)
- `GET /api/user/favorites` - Get all favorites (Protected)

### Queue
- `POST /api/user/queue/add` - Add song to queue (Protected)
- `GET /api/user/queue` - Get queue (Protected)
- `DELETE /api/user/queue/clear` - Clear queue (Protected)

### Playlists
- `POST /api/user/playlists` - Create playlist (Protected)
- `GET /api/user/playlists` - Get user playlists (Protected)
- `POST /api/user/playlists/:playlistId/songs` - Add song to playlist (Protected)
- `DELETE /api/user/playlists/:playlistId/songs/:songId` - Remove song from playlist (Protected)
- `DELETE /api/user/playlists/:playlistId` - Delete playlist (Protected)

## How to Use

### Creating a User Account
1. Open `http://localhost:8000` (or your frontend URL)
2. You'll be redirected to `auth.html`
3. Click "Sign up here" to create a new account
4. Fill in username, email, and password
5. Click "Sign Up"

### Logging In
1. On auth page, enter your email and password
2. Click "Login"
3. You'll be redirected to the main app

### Using Features

#### Favorites
- Click ❤️ icon on any song to add to favorites
- Go to ❤️ Favourites tab to view saved songs
- Click ✕ to remove from favorites

#### Queue
- Click queue button (🎵) to open queue panel
- Songs are saved to user's queue in database
- Clear queue with "Clear Queue" button

#### Playlists
- Create playlists using the UI (needs to be added)
- Add songs from search results to playlists
- View and manage playlists in your profile

### Logging Out
- Click 🚪 button in header to logout
- All data is saved to database
- Can login again to access same account

## Important Notes

### Database
- All user data, favorites, playlists, and queue are stored in MongoDB
- Local storage is still used for temporary UI state
- Sync between local storage and database as needed

### Security
- Passwords are hashed using bcryptjs
- JWT tokens expire after 30 days
- Include token in Authorization header for protected routes

### CORS
- Frontend and backend must have matching CORS settings
- Update CORS_ORIGIN in .env if frontend URL changes

## Troubleshooting

### "Cannot find module" errors
- Run `npm install` in Backend directory
- Check if all dependencies are listed in package.json

### MongoDB connection errors
- Ensure MongoDB service is running
- Check MONGODB_URI in .env file
- If using MongoDB Atlas, whitelist your IP

### CORS errors
- Check CORS settings in server.js
- Update CORS_ORIGIN in .env to match frontend URL
- Ensure credentials are being sent with requests

### Login redirects to auth page
- Check if JWT_SECRET is set in .env
- Verify token is stored in localStorage
- Check browser console for errors

## Next Steps

1. ✅ Customize UI for playlists display
2. ✅ Add playlist creation form in frontend
3. ✅ Implement queue UI
4. ✅ Add profile page to view user info
5. ✅ Add search and filter for favorites/playlists
6. ✅ Implement sharing playlists
7. ✅ Add follow users feature
8. ✅ Add recommendations based on favorites

## Support
For issues or questions, check the console logs in browser and server terminal for error messages.
