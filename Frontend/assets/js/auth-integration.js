// ─── AUTHENTICATION & API ────────────────────────────────────────────────────
const API_URL = 'http://localhost:5000/api/user';
let authToken = localStorage.getItem('authToken');
let currentUser = null;

// Check authentication on page load
function checkAuth() {
  if (!authToken) {
    window.location.href = 'auth.html';
    return;
  }
  loadCurrentUser();
}

// Load current user data
async function loadCurrentUser() {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      console.log('User loaded:', currentUser);
      
      // Update user info in header
      const userInfo = document.getElementById('user-info');
      if (userInfo) {
        userInfo.textContent = `@${currentUser.username}`;
      }
    } else {
      logout();
    }
  } catch (error) {
    console.error('Error loading user:', error);
  }
}

// Logout
function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('napster_queue');
  localStorage.removeItem('napster_favs');
  localStorage.removeItem('napster_history');
  localStorage.removeItem('napster_settings');
  window.location.href = 'auth.html';
}

// ─── FAVORITES API FUNCTIONS ─────────────────────────────────────────────────
async function addToFavoritesAPI(song) {
  try {
    const response = await fetch(`${API_URL}/favorites/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        songId: song.id,
        songName: song.song,
        artist: song.artists,
        album: song.album,
        duration: song.duration,
      }),
    });

    const data = await response.json();
    if (data.success) {
      console.log('Added to favorites:', song.song);
      return true;
    } else {
      console.error('Error adding to favorites:', data.message);
      return false;
    }
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
}

async function removeFromFavoritesAPI(songId) {
  try {
    const response = await fetch(`${API_URL}/favorites/${songId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      console.log('Removed from favorites');
      return true;
    } else {
      console.error('Error removing from favorites:', data.message);
      return false;
    }
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
}

async function getFavoritesAPI() {
  try {
    const response = await fetch(`${API_URL}/favorites`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      return data.favorites;
    }
  } catch (error) {
    console.error('Error fetching favorites:', error);
  }
  return [];
}

// ─── QUEUE API FUNCTIONS ─────────────────────────────────────────────────────
async function addToQueueAPI(song) {
  try {
    const response = await fetch(`${API_URL}/queue/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        songId: song.id,
        songName: song.song,
        artist: song.artists,
        album: song.album,
        duration: song.duration,
      }),
    });

    const data = await response.json();
    if (data.success) {
      console.log('Added to queue');
      return true;
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return false;
}

async function getQueueAPI() {
  try {
    const response = await fetch(`${API_URL}/queue`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      return data.queue;
    }
  } catch (error) {
    console.error('Error fetching queue:', error);
  }
  return [];
}

async function clearQueueAPI() {
  try {
    const response = await fetch(`${API_URL}/queue/clear`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      console.log('Queue cleared');
      return true;
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return false;
}

// ─── PLAYLIST API FUNCTIONS ──────────────────────────────────────────────────
async function createPlaylistAPI(name, description, isPublic = false) {
  try {
    const response = await fetch(`${API_URL}/playlists`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        name,
        description,
        isPublic,
      }),
    });

    const data = await response.json();
    if (data.success) {
      console.log('Playlist created:', data.playlist);
      return data.playlist;
    } else {
      console.error('Error creating playlist:', data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return null;
}

async function getPlaylistsAPI() {
  try {
    const response = await fetch(`${API_URL}/playlists`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      return data.playlists;
    }
  } catch (error) {
    console.error('Error fetching playlists:', error);
  }
  return [];
}

async function addSongToPlaylistAPI(playlistId, song) {
  try {
    const response = await fetch(`${API_URL}/playlists/${playlistId}/songs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        songId: song.id,
        songName: song.song,
        artist: song.artists,
        album: song.album,
        duration: song.duration,
      }),
    });

    const data = await response.json();
    if (data.success) {
      console.log('Song added to playlist');
      return true;
    } else {
      console.error('Error:', data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return false;
}

async function removeSongFromPlaylistAPI(playlistId, songId) {
  try {
    const response = await fetch(`${API_URL}/playlists/${playlistId}/songs/${songId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      console.log('Song removed from playlist');
      return true;
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return false;
}

async function deletePlaylistAPI(playlistId) {
  try {
    const response = await fetch(`${API_URL}/playlists/${playlistId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await response.json();
    if (data.success) {
      console.log('Playlist deleted');
      return true;
    }
  } catch (error) {
    console.error('Error:', error);
  }
  return false;
}

// ─── Initialize Auth on Page Load ────────────────────────────────────────────
window.addEventListener('load', () => {
  checkAuth();
});
