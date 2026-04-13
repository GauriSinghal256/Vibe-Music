const API_URL = 'http://localhost:5000/api/user';

// Toggle between login and register forms
function toggleAuthForm() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (loginForm.style.display === 'block') {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
  } else {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  }

  // Clear errors
  clearErrors();
}

// Clear error messages
function clearErrors() {
  document.querySelectorAll('.error').forEach((el) => (el.style.display = 'none'));
}

// Show error message
function showError(elementId, message) {
  const errorEl = document.getElementById(elementId);
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

// Show loading state
function showLoading(loadingId, show = true) {
  const loadingEl = document.getElementById(loadingId);
  if (loadingEl) {
    loadingEl.style.display = show ? 'block' : 'none';
  }
}

// Store token in localStorage
function storeToken(token) {
  localStorage.setItem('authToken', token);
}

// Get token from localStorage
function getToken() {
  return localStorage.getItem('authToken');
}

// Redirect to main app
function redirectToApp() {
  window.location.href = 'index.html';
}

// Login form submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showError('loginError', 'Please fill in all fields');
    return;
  }

  showLoading('loginLoading', true);

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      storeToken(data.token);
      showLoading('loginLoading', false);
      redirectToApp();
    } else {
      showError('loginError', data.message || 'Login failed');
      showLoading('loginLoading', false);
    }
  } catch (error) {
    showError('loginError', error.message || 'An error occurred');
    showLoading('loginLoading', false);
  }
});

// Register form submission
document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;

  if (!username || !email || !password) {
    showError('registerError', 'Please fill in all fields');
    return;
  }

  if (password.length < 6) {
    showError('registerPasswordError', 'Password must be at least 6 characters');
    return;
  }

  showLoading('registerLoading', true);

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (data.success) {
      storeToken(data.token);
      showLoading('registerLoading', false);
      redirectToApp();
    } else {
      showError('registerError', data.message || 'Registration failed');
      showLoading('registerLoading', false);
    }
  } catch (error) {
    showError('registerError', error.message || 'An error occurred');
    showLoading('registerLoading', false);
  }
});

// Check if user is already logged in
window.addEventListener('load', () => {
  const token = getToken();
  if (token) {
    redirectToApp();
  }
});
