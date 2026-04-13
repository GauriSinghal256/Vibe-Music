const express = require('express');
const router = express.Router();
const { protect } = require('../middleware.js/auth');
const {
  register,
  login,
  getCurrentUser,
  addToFavorites,
  removeFromFavorites,
  getFavorites,
  addToQueue,
  getQueue,
  clearQueue,
  createPlaylist,
  getUserPlaylists,
  addSongToPlaylist,
  removeSongFromPlaylist,
  deletePlaylist,
} = require('../controllers.js/userController');

// Auth Routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', protect, getCurrentUser);

// Favorites Routes
router.post('/favorites/add', protect, addToFavorites);
router.delete('/favorites/:songId', protect, removeFromFavorites);
router.get('/favorites', protect, getFavorites);

// Queue Routes
router.post('/queue/add', protect, addToQueue);
router.get('/queue', protect, getQueue);
router.delete('/queue/clear', protect, clearQueue);

// Playlist Routes
router.post('/playlists', protect, createPlaylist);
router.get('/playlists', protect, getUserPlaylists);
router.post('/playlists/:playlistId/songs', protect, addSongToPlaylist);
router.delete('/playlists/:playlistId/songs/:songId', protect, removeSongFromPlaylist);
router.delete('/playlists/:playlistId', protect, deletePlaylist);

module.exports = router;
