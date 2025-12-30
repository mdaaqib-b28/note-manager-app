// Auto-detect API URL - works for both server and direct file opening
const API_URL = (window.location.protocol === 'file:' || window.location.protocol === 'file://') 
  ? 'http://localhost:5000/api' 
  : window.location.origin + '/api';

// Show error message
function showError(message) {
  const errorDiv = document.getElementById('errorMessage');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
      errorDiv.style.display = 'none';
    }, 5000);
  }
}

// Show success message
function showSuccess(message) {
  const successDiv = document.getElementById('successMessage');
  if (successDiv) {
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    setTimeout(() => {
      successDiv.style.display = 'none';
    }, 3000);
  }
}

// Handle Signup
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (username.length < 3) {
      showError('Username must be at least 3 characters');
      return;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Save token to localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
          window.location.href = 'notes.html';
        }, 1500);
      } else {
        showError(data.message || 'Signup failed. Please try again.');
      }
    } catch (error) {
      showError('Network error. Please check your connection.');
      console.error('Signup error:', error);
    }
  });
}

// Handle Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Save token to localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        showSuccess('Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = 'notes.html';
        }, 1000);
      } else {
        showError(data.message || 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      showError('Network error. Please check your connection.');
      console.error('Login error:', error);
    }
  });
}

// No automatic redirect on login/signup pages - let user choose to login or signup
// Only notes.html will check for authentication

