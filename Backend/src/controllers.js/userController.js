const User = require('../models.js/User');
const Playlist = require('../models.js/Playlist');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // Check if user already exists
    let user = await User.findOne({ $or: [{ email }, { username }] });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    user = await User.create({
      username,
      email,
      password,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('playlists');

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/user/favorites/add
// @desc    Add song to favorites
// @access  Private
exports.addToFavorites = async (req, res) => {
  try {
    const { songId, songName, artist, album, duration } = req.body;

    const user = await User.findById(req.user.id);

    // Check if already in favorites
    const isFavorite = user.favorites.some((fav) => fav.songId === songId);
    if (isFavorite) {
      return res.status(400).json({ success: false, message: 'Song already in favorites' });
    }

    user.favorites.push({
      songId,
      songName,
      artist,
      album,
      duration,
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Song added to favorites',
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/user/favorites/:songId
// @desc    Remove song from favorites
// @access  Private
exports.removeFromFavorites = async (req, res) => {
  try {
    const { songId } = req.params;

    const user = await User.findById(req.user.id);

    user.favorites = user.favorites.filter((fav) => fav.songId !== songId);

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Song removed from favorites',
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/user/favorites
// @desc    Get all favorite songs
// @access  Private
exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/user/queue/add
// @desc    Add song to queue
// @access  Private
exports.addToQueue = async (req, res) => {
  try {
    const { songId, songName, artist, album, duration } = req.body;

    const user = await User.findById(req.user.id);

    user.queue.push({
      songId,
      songName,
      artist,
      album,
      duration,
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Song added to queue',
      queue: user.queue,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/user/queue
// @desc    Get queue
// @access  Private
exports.getQueue = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      queue: user.queue,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/user/queue/clear
// @desc    Clear queue
// @access  Private
exports.clearQueue = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    user.queue = [];

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Queue cleared',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/playlists
// @desc    Create a new playlist
// @access  Private
exports.createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide a playlist name' });
    }

    const playlist = await Playlist.create({
      name,
      description,
      isPublic: isPublic || false,
      user: req.user.id,
    });

    const user = await User.findById(req.user.id);
    user.playlists.push(playlist._id);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Playlist created',
      playlist,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   GET /api/playlists
// @desc    Get user's playlists
// @access  Private
exports.getUserPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: req.user.id });

    res.status(200).json({
      success: true,
      playlists,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   POST /api/playlists/:playlistId/songs
// @desc    Add song to playlist
// @access  Private
exports.addSongToPlaylist = async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { songId, songName, artist, album, duration } = req.body;

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    // Check if user owns the playlist
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Check if song already in playlist
    const isSongInPlaylist = playlist.songs.some((song) => song.songId === songId);
    if (isSongInPlaylist) {
      return res.status(400).json({ success: false, message: 'Song already in playlist' });
    }

    playlist.songs.push({
      songId,
      songName,
      artist,
      album,
      duration,
    });

    await playlist.save();

    res.status(200).json({
      success: true,
      message: 'Song added to playlist',
      playlist,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/playlists/:playlistId/songs/:songId
// @desc    Remove song from playlist
// @access  Private
exports.removeSongFromPlaylist = async (req, res) => {
  try {
    const { playlistId, songId } = req.params;

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    // Check if user owns the playlist
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    playlist.songs = playlist.songs.filter((song) => song.songId !== songId);

    await playlist.save();

    res.status(200).json({
      success: true,
      message: 'Song removed from playlist',
      playlist,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route   DELETE /api/playlists/:playlistId
// @desc    Delete a playlist
// @access  Private
exports.deletePlaylist = async (req, res) => {
  try {
    const { playlistId } = req.params;

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }

    // Check if user owns the playlist
    if (playlist.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Playlist.findByIdAndDelete(playlistId);

    const user = await User.findById(req.user.id);
    user.playlists = user.playlists.filter((id) => id.toString() !== playlistId);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Playlist deleted',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
