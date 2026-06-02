require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'admin123';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Simple Auth Middleware for Admin Routes
const authenticateAdmin = (req, res, next) => {
  const passcode = req.headers['admin-passcode'];
  if (passcode === ADMIN_PASSCODE) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized: Invalid admin passcode.' });
  }
};

// ==========================================
// PROJECTS API
// ==========================================

// Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await db.all('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve projects from database.' });
  }
});

// Get a single project
app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve project.' });
  }
});

// Add a new project
app.post('/api/projects', authenticateAdmin, async (req, res) => {
  const { title, description, category, technologies, image_url, live_url, github_url } = req.body;
  
  if (!title || !description || !category || !technologies || !image_url) {
    return res.status(400).json({ error: 'Required fields: title, description, category, technologies, image_url.' });
  }

  try {
    const result = await db.run(
      `INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description, category, technologies, image_url, live_url || '', github_url || '']
    );
    res.status(201).json({ message: 'Project created successfully.', projectId: result.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add project to database.' });
  }
});

// Update a project
app.put('/api/projects/:id', authenticateAdmin, async (req, res) => {
  const { title, description, category, technologies, image_url, live_url, github_url } = req.body;
  const projectId = req.params.id;

  if (!title || !description || !category || !technologies || !image_url) {
    return res.status(400).json({ error: 'Required fields: title, description, category, technologies, image_url.' });
  }

  try {
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    await db.run(
      `UPDATE projects 
       SET title = ?, description = ?, category = ?, technologies = ?, image_url = ?, live_url = ?, github_url = ?
       WHERE id = ?`,
      [title, description, category, technologies, image_url, live_url || '', github_url || '', projectId]
    );

    res.json({ message: 'Project updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

// Delete a project
app.delete('/api/projects/:id', authenticateAdmin, async (req, res) => {
  try {
    const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    await db.run('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// ==========================================
// CONTACT MESSAGES API
// ==========================================

// Submit a contact message
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All contact fields are required: name, email, subject, message.' });
  }

  try {
    await db.run(
      `INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)`,
      [name, email, subject, message]
    );
    res.status(201).json({ message: 'Message sent successfully. Thank you!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record message in database.' });
  }
});

// Get all contact messages (Admin only)
app.get('/api/messages', authenticateAdmin, async (req, res) => {
  try {
    const messages = await db.all('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// Delete a message (Admin only)
app.delete('/api/messages/:id', authenticateAdmin, async (req, res) => {
  try {
    const message = await db.get('SELECT * FROM messages WHERE id = ?', [req.params.id]);
    if (!message) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    await db.run('DELETE FROM messages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

// Fallback to serving the main portfolio app for undefined routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Portfolio Server running at http://localhost:${PORT}`);
  console.log(`Admin passcode is set to: "${ADMIN_PASSCODE}"`);
  console.log(`====================================================`);
});
