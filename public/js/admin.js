document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initSidebarTabs();
  initModalEvents();
  initFormSubmit();
  initLogout();
});

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' 
    ? '<i class="fa-solid fa-circle-check"></i>' 
    : '<i class="fa-solid fa-circle-exclamation"></i>';
    
  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slide-in 0.4s reverse forwards';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// ==========================================
// AUTHENTICATION LOGIC
// ==========================================
let adminPasscode = localStorage.getItem('admin-passcode') || '';

async function checkAuth() {
  const authOverlay = document.getElementById('auth-overlay');
  const adminWrapper = document.getElementById('admin-wrapper');
  
  if (adminPasscode) {
    // Validate saved passcode by making a request
    const isValid = await validatePasscode(adminPasscode);
    if (isValid) {
      authOverlay.style.display = 'none';
      adminWrapper.style.display = 'flex';
      loadDashboardData();
      return;
    }
  }
  
  // Show auth form
  authOverlay.style.display = 'flex';
  adminWrapper.style.display = 'none';
  
  const authForm = document.getElementById('auth-form');
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const passcodeVal = document.getElementById('admin-passcode-input').value.trim();
    
    const isValid = await validatePasscode(passcodeVal);
    if (isValid) {
      adminPasscode = passcodeVal;
      localStorage.setItem('admin-passcode', adminPasscode);
      authOverlay.style.display = 'none';
      adminWrapper.style.display = 'flex';
      showToast('Authentication successful.', 'success');
      loadDashboardData();
    } else {
      showToast('Invalid admin passcode. Access denied.', 'error');
    }
  });
}

async function validatePasscode(passcode) {
  try {
    const response = await fetch('/api/messages', {
      headers: {
        'admin-passcode': passcode
      }
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

function initLogout() {
  const logoutBtn = document.getElementById('logout-btn');
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('admin-passcode');
    location.reload();
  });
}

// ==========================================
// TABS NAVIGATION
// ==========================================
function initSidebarTabs() {
  const tabs = document.querySelectorAll('.sidebar-nav button');
  const sections = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('nav-tabactive'));
      tab.classList.add('nav-tabactive');

      const targetSectionId = tab.getAttribute('data-tab');
      sections.forEach(sec => {
        if (sec.getAttribute('id') === targetSectionId) {
          sec.classList.add('active');
        } else {
          sec.classList.remove('active');
        }
      });
    });
  });
}

// ==========================================
// DATA LOADING
// ==========================================
async function loadDashboardData() {
  await Promise.all([
    loadProjects(),
    loadMessages()
  ]);
}

async function loadProjects() {
  const tableBody = document.getElementById('projects-table-body');
  const countStat = document.getElementById('stat-projects-count');
  
  try {
    const response = await fetch('/api/projects');
    if (!response.ok) throw new Error('Failed to load projects.');
    
    const projects = await response.json();
    countStat.textContent = projects.length;
    
    if (projects.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted);">
            No projects in the database.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = projects.map(proj => {
      const techList = proj.technologies.split(',').map(t => t.trim());
      const techTags = techList.map(t => `<span>${t}</span>`).join('');
      const date = new Date(proj.created_at).toLocaleDateString();

      return `
        <tr>
          <td><strong>${proj.title}</strong></td>
          <td><span class="badge" style="margin-bottom:0; font-size:0.75rem;">${proj.category}</span></td>
          <td><div class="table-tech-tags">${techTags}</div></td>
          <td>${date}</td>
          <td style="text-align: right;">
            <div class="action-buttons">
              <button class="btn-action edit" onclick="openEditModal(${proj.id})" title="Edit Project">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-action delete" onclick="deleteProject(${proj.id})" title="Delete Project">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function loadMessages() {
  const tableBody = document.getElementById('messages-table-body');
  const countStat = document.getElementById('stat-messages-count');
  const inboxCount = document.getElementById('inbox-count');
  
  try {
    const response = await fetch('/api/messages', {
      headers: { 'admin-passcode': adminPasscode }
    });
    if (!response.ok) throw new Error('Failed to load inquiries.');
    
    const messages = await response.json();
    countStat.textContent = messages.length;
    
    if (messages.length > 0) {
      inboxCount.textContent = messages.length;
      inboxCount.style.display = 'inline-block';
    } else {
      inboxCount.style.display = 'none';
    }

    if (messages.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted);">
            Inbox is empty.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = messages.map(msg => {
      const date = new Date(msg.created_at).toLocaleString();
      return `
        <tr>
          <td><strong>${msg.name}</strong></td>
          <td><a href="mailto:${msg.email}" style="color: var(--secondary);">${msg.email}</a></td>
          <td>${msg.subject}</td>
          <td><div class="msg-td-body" title="${msg.message}">${msg.message}</div></td>
          <td style="white-space: nowrap;">${date}</td>
          <td style="text-align: right;">
            <div class="action-buttons">
              <button class="btn-action delete" onclick="deleteMessage(${msg.id})" title="Delete Message">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ==========================================
// ACTIONS (DELETE & OPEN MODAL)
// ==========================================
window.deleteProject = async function(id) {
  if (!confirm('Are you sure you want to delete this project?')) return;
  
  try {
    const response = await fetch(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: { 'admin-passcode': adminPasscode }
    });
    const data = await response.json();
    
    if (response.ok) {
      showToast(data.message, 'success');
      loadProjects();
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
};

window.deleteMessage = async function(id) {
  if (!confirm('Are you sure you want to delete this inquiry?')) return;
  
  try {
    const response = await fetch(`/api/messages/${id}`, {
      method: 'DELETE',
      headers: { 'admin-passcode': adminPasscode }
    });
    const data = await response.json();
    
    if (response.ok) {
      showToast(data.message, 'success');
      loadMessages();
    } else {
      throw new Error(data.error);
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
};

// ==========================================
// ADD/EDIT FORM EVENTS & SUBMIT
// ==========================================
function initModalEvents() {
  const modal = document.getElementById('admin-project-modal');
  const closeBtn = document.getElementById('admin-modal-close');
  const addBtn = document.getElementById('add-project-btn');
  
  addBtn.addEventListener('click', () => {
    openAddModal();
  });
  
  closeBtn.addEventListener('click', closeAdminModal);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAdminModal();
  });
}

function openAddModal() {
  const modal = document.getElementById('admin-project-modal');
  const form = document.getElementById('project-form');
  
  form.reset();
  document.getElementById('edit-project-id').value = '';
  document.getElementById('modal-form-title').textContent = 'Add Project';
  
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

window.openEditModal = async function(id) {
  const modal = document.getElementById('admin-project-modal');
  const form = document.getElementById('project-form');
  
  form.reset();
  document.getElementById('modal-form-title').textContent = 'Edit Project';
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');

  try {
    const response = await fetch(`/api/projects/${id}`);
    if (!response.ok) throw new Error('Could not fetch project info.');
    
    const proj = await response.json();
    
    document.getElementById('edit-project-id').value = proj.id;
    document.getElementById('project-title').value = proj.title;
    document.getElementById('project-category').value = proj.category;
    document.getElementById('project-tech').value = proj.technologies;
    document.getElementById('project-image').value = proj.image_url;
    document.getElementById('project-live').value = proj.live_url;
    document.getElementById('project-github').value = proj.github_url;
    document.getElementById('project-desc').value = proj.description;
  } catch (error) {
    showToast(error.message, 'error');
    closeAdminModal();
  }
};

function closeAdminModal() {
  const modal = document.getElementById('admin-project-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function initFormSubmit() {
  const form = document.getElementById('project-form');
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const editId = document.getElementById('edit-project-id').value;
    const isEdit = editId !== '';
    
    const url = isEdit ? `/api/projects/${editId}` : '/api/projects';
    const method = isEdit ? 'PUT' : 'POST';
    
    const projectData = {
      title: document.getElementById('project-title').value.trim(),
      category: document.getElementById('project-category').value,
      technologies: document.getElementById('project-tech').value.trim(),
      image_url: document.getElementById('project-image').value.trim(),
      live_url: document.getElementById('project-live').value.trim(),
      github_url: document.getElementById('project-github').value.trim(),
      description: document.getElementById('project-desc').value.trim()
    };
    
    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'admin-passcode': adminPasscode
        },
        body: JSON.stringify(projectData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showToast(data.message, 'success');
        closeAdminModal();
        loadProjects();
      } else {
        throw new Error(data.error || 'Server error saving project.');
      }
    } catch (error) {
      showToast(error.message, 'error');
    }
  });
}
