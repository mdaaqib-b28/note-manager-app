// Auto-detect API URL - works for both server and direct file opening
const API_URL = (window.location.protocol === 'file:' || window.location.protocol === 'file://') 
  ? 'http://localhost:5000/api' 
  : window.location.origin + '/api';

// Get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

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

// Load all notes
async function loadNotes() {
  const token = getToken();
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/notes`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'index.html';
      return;
    }

    const notes = await response.json();
    displayNotes(notes);
  } catch (error) {
    showError('Failed to load notes. Please refresh the page.');
    console.error('Load notes error:', error);
  }
}

// Display notes in the UI
function displayNotes(notes) {
  const notesList = document.getElementById('notesList');
  
  if (notes.length === 0) {
    notesList.innerHTML = `
      <div class="empty-state">
        <h3>No notes yet</h3>
        <p>Create your first note above to get started!</p>
      </div>
    `;
    return;
  }

  notesList.innerHTML = notes.map(note => {
    const date = new Date(note.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <div class="note-card">
        <div class="note-header">
          <h3 class="note-title">${escapeHtml(note.title)}</h3>
          <button class="btn btn-danger" onclick="deleteNote('${note._id}')">Delete</button>
        </div>
        <p class="note-description">${escapeHtml(note.description)}</p>
        <p class="note-date">Created: ${date}</p>
      </div>
    `;
  }).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Save new note
const noteForm = document.getElementById('noteForm');
if (noteForm) {
  noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('noteTitle').value.trim();
    const description = document.getElementById('noteDescription').value.trim();

    if (!title || !description) {
      showError('Please fill in both title and description');
      return;
    }

    const token = getToken();
    if (!token) {
      window.location.href = 'index.html';
      return;
    }

    try {
      const response = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, description })
      });

      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
        return;
      }

      const data = await response.json();

      if (response.ok) {
        // Clear form
        noteForm.reset();
        showSuccess('Note saved successfully!');
        // Reload notes
        loadNotes();
      } else {
        showError(data.message || 'Failed to save note. Please try again.');
      }
    } catch (error) {
      showError('Network error. Please check your connection.');
      console.error('Save note error:', error);
    }
  });
}

// Delete note
async function deleteNote(noteId) {
  if (!confirm('Are you sure you want to delete this note?')) {
    return;
  }

  const token = getToken();
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/notes/${noteId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'index.html';
      return;
    }

    const data = await response.json();

    if (response.ok) {
      showSuccess('Note deleted successfully!');
      // Reload notes
      loadNotes();
    } else {
      showError(data.message || 'Failed to delete note. Please try again.');
    }
  } catch (error) {
    showError('Network error. Please check your connection.');
    console.error('Delete note error:', error);
  }
}

// Logout functionality
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  });
}

// Check authentication on page load
window.addEventListener('DOMContentLoaded', () => {
  const token = getToken();
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  // Load notes when page loads
  loadNotes();
});

