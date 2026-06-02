document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initTypingEffect();
  initActiveLinkTracker();
  fetchProjects();
  initContactForm();
  initSkillsAnimation();
  initModalCloseEvents();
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
  
  // Slide out and remove toast after 4 seconds
  setTimeout(() => {
    toast.style.animation = 'slide-in 0.4s reverse forwards';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// ==========================================
// SCROLL EFFECTS
// ==========================================
function initHeaderScroll() {
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-links a');

  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const isOpen = navLinks.classList.contains('open');
    menuToggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });

  // Close mobile drawer when clicking a link
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
  });
}

// ==========================================
// TYPING EFFECT
// ==========================================
function initTypingEffect() {
  const words = ['Full-Stack Architectures', 'Robust Backend APIs', 'Stunning User Experiences', 'Scalable Database Schemas'];
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpeed = 100;
  const deletingSpeed = 50;
  const delayBetweenWords = 2000;
  const targetElement = document.getElementById('typing-text');

  if (!targetElement) return;

  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      targetElement.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      targetElement.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? deletingSpeed : typingSpeed;

    if (!isDeleting && charIndex === currentWord.length) {
      speed = delayBetweenWords;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      speed = 500;
    }

    setTimeout(type, speed);
  }

  type();
}

// ==========================================
// NAVIGATION TRACKER (SCROLL SPY)
// ==========================================
function initActiveLinkTracker() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a.nav-link:not(.admin-btn)');

  const options = {
    root: null,
    threshold: 0.3,
    rootMargin: '-80px 0px 0px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, options);

  sections.forEach(section => observer.observe(section));
}

// ==========================================
// SKILLS PROGRESS FILL ON SCROLL
// ==========================================
function initSkillsAnimation() {
  const skillBars = document.querySelectorAll('.progress-fill');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const targetWidth = fill.style.width;
        fill.style.width = '0';
        setTimeout(() => {
          fill.style.width = targetWidth;
        }, 100);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });

  skillBars.forEach(bar => observer.observe(bar));
}

// ==========================================
// PROJECTS LOADING & FILTERING
// ==========================================
let allProjectsData = [];

async function fetchProjects() {
  const grid = document.getElementById('projects-grid');
  try {
    const response = await fetch('/api/projects');
    if (!response.ok) throw new Error('Could not fetch projects.');
    
    allProjectsData = await response.json();
    renderProjects(allProjectsData);
    initFilterEvents();
  } catch (error) {
    console.error(error);
    grid.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <p>Failed to load projects. Please try refreshing.</p>
      </div>
    `;
  }
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  
  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="loading-state">
        <p>No projects found in this category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = projects.map(proj => {
    const techArray = proj.technologies.split(',').map(t => t.trim());
    const techTags = techArray.map(tech => `<span class="tech-tag">${tech}</span>`).join('');
    
    return `
      <div class="project-card" data-category="${proj.category.toLowerCase()}">
        <div class="project-img-wrapper">
          <img src="${proj.image_url}" alt="${proj.title}" loading="lazy">
          <span class="project-badge">${proj.category}</span>
        </div>
        <div class="project-card-content">
          <h3>${proj.title}</h3>
          <p>${proj.description}</p>
          <div class="project-tech">
            ${techTags}
          </div>
          <div class="project-links">
            <button class="btn btn-primary detail-btn" onclick="openProjectModal(${proj.id})">
              Details <i class="fa-solid fa-circle-info"></i>
            </button>
            ${proj.github_url ? `<a href="${proj.github_url}" target="_blank" class="btn btn-secondary"><i class="fa-brands fa-github"></i> Code</a>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function initFilterEvents() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active filter button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      
      if (filterValue === 'all') {
        renderProjects(allProjectsData);
      } else {
        const filtered = allProjectsData.filter(proj => 
          proj.category.toLowerCase() === filterValue
        );
        renderProjects(filtered);
      }
    });
  });
}

// ==========================================
// MODAL LOGIC
// ==========================================
window.openProjectModal = async function(id) {
  const modal = document.getElementById('project-modal');
  const content = document.getElementById('modal-content');
  
  // Set placeholder loading
  content.innerHTML = `
    <div style="text-align:center; padding: 3rem 0; color: var(--text-muted);">
      <i class="fa-solid fa-spinner fa-spin" style="font-size: 2rem; color: var(--primary);"></i>
      <p style="margin-top: 1rem;">Retrieving specifications...</p>
    </div>
  `;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; // Lock background scroll

  try {
    const response = await fetch(`/api/projects/${id}`);
    if (!response.ok) throw new Error('Failed to load project details.');
    
    const proj = await response.json();
    const techArray = proj.technologies.split(',').map(t => t.trim());
    const techTags = techArray.map(tech => `<span class="tech-tag" style="background:rgba(99,102,241,0.08); border-color:var(--primary-glow);">${tech}</span>`).join('');

    content.innerHTML = `
      <img src="${proj.image_url}" alt="${proj.title}" class="modal-hero-img">
      <div class="modal-meta">
        <div>
          <span class="badge" style="margin-bottom:0.8rem;">${proj.category}</span>
          <h2 class="modal-title">${proj.title}</h2>
        </div>
        <div style="display: flex; gap: 1rem; align-items: center;">
          ${proj.github_url ? `<a href="${proj.github_url}" target="_blank" class="btn btn-secondary"><i class="fa-brands fa-github"></i> Repository</a>` : ''}
          ${proj.live_url ? `<a href="${proj.live_url}" target="_blank" class="btn btn-primary"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo</a>` : ''}
        </div>
      </div>
      <div class="project-tech" style="margin-bottom: 2rem;">
        ${techTags}
      </div>
      <p class="modal-body-desc">${proj.description}</p>
    `;
  } catch (error) {
    content.innerHTML = `
      <div style="text-align:center; padding: 2rem 0; color: var(--danger);">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem;"></i>
        <p style="margin-top: 1rem;">Error retrieving specs: ${error.message}</p>
      </div>
    `;
  }
};

function closeModal() {
  const modal = document.getElementById('project-modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = 'auto'; // Unlock background scroll
}

function initModalCloseEvents() {
  const closeBtn = document.getElementById('modal-close');
  const modal = document.getElementById('project-modal');
  
  closeBtn.addEventListener('click', closeModal);
  
  // Close if clicking overlay outer container
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close with Esc key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

// ==========================================
// CONTACT FORM SUBMISSION
// ==========================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = form.querySelector('.form-submit-btn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Disable submit button and show loading state
    submitBtn.disabled = true;
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Transmission...';

    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      subject: document.getElementById('subject').value,
      message: document.getElementById('message').value
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        showToast(data.message || 'Message transmitted successfully!', 'success');
        form.reset();
      } else {
        throw new Error(data.error || 'Server error, transmission failed.');
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      // Re-enable submit button
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

// Simulated Resume Button Click Toast
const resumeBtn = document.getElementById('download-resume-btn');
if (resumeBtn) {
  resumeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Download started (Simulated resume PDF retrieved).', 'success');
  });
}
