# Full-Stack Personal Portfolio Website & CMS

A beautiful, modern, and highly interactive full-stack personal portfolio website designed for developers to showcase their projects, skills, and timeline. Features a responsive, glassmorphic dark-theme UI and includes an integrated CMS Admin Dashboard for real-time project management and client inquiry reading.

## 🚀 Features

- **Responsive Frontend UI**: Clean typography, glassmorphism card layouts, floating interactive blur gradients, scrolling-spy active navigation, and responsive drawer menus.
- **Seeded SQL Database**: Uses **SQLite** for instant, zero-configuration local database storage. The database builds and seeds itself with mock projects automatically on first startup.
- **Admin Dashboard**: Accessible at `/admin.html` to add, edit, or delete projects and read or delete incoming client inquiries.
- **Secured REST APIs**: Core admin endpoints are guarded with passcode verification headers.
- **Dynamic Typing Effect**: Seamlessly scrolls through custom subtitles in the hero section.
- **Interactive Progress Fill**: Skills progress fills animate smoothly when scrolled into the viewport.
- **Contact Forms**: Real-time validation and asynchronous submission using Fetch API, with interactive slide-in toast notifications.

---

## 🛠️ Technology Stack

- **Frontend**: Vanilla HTML5, CSS3 (Custom Grid system, Backdrop-Filter, Animations), JavaScript (ES6+ API fetches & DOM).
- **Backend**: Node.js, Express.js.
- **Database**: SQLite (via `sqlite3` driver).

---

## 💻 Local Quick Start

### 1. Install Dependencies
Run the install command in the project directory:
```bash
npm install
```

### 2. Configure Environment Variables (Optional)
Create a `.env` file in the root directory to customize the listening port and admin passcode:
```env
PORT=3000
ADMIN_PASSCODE=admin123
```
*Note: If no `.env` file is present, the app defaults to port `3000` and passcode `"admin123"`.*

### 3. Start the Server
Run the startup script:
```bash
npm start
```

Open your browser and navigate to:
- Portfolio Home: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin.html` (Default passcode: `admin123`)

---

## 🔌 API Endpoints Reference

### Projects API
- `GET /api/projects` - Retrieve all projects in database (Public).
- `GET /api/projects/:id` - Retrieve specific project details (Public).
- `POST /api/projects` - Create a new project (Admin Only - Requires `admin-passcode` header).
- `PUT /api/projects/:id` - Update project details (Admin Only - Requires `admin-passcode` header).
- `DELETE /api/projects/:id` - Remove a project (Admin Only - Requires `admin-passcode` header).

### Contact Messages API
- `POST /api/contact` - Submit a contact message (Public).
- `GET /api/messages` - Retrieve all client inquiries (Admin Only - Requires `admin-passcode` header).
- `DELETE /api/messages/:id` - Delete an inquiry (Admin Only - Requires `admin-passcode` header).

---

## 📂 Project Structure

```
├── package.json          # Node dependencies & project scripts
├── server.js             # Core Express server config, middleware & API paths
├── database.js           # SQLite initialization, schema creation & seed script
├── portfolio.db          # Database file (generated on start)
└── public/               # Static frontend client files
    ├── index.html        # Main portfolio views & modals layout
    ├── admin.html        # CMS Admin console view
    ├── css/
    │   ├── style.css     # Dark-mode portfolio styling & animations
    │   └── admin.css     # Clean admin panel dashboard styling
    └── js/
        ├── app.js        # Form submits, typing animations & project fetches
        └── admin.js      # Auth verification & admin CRUD fetch calls
```

---

## 📤 Pushing to Git

Follow these steps to upload this project to your GitHub repository:

1. **Initialize Git**:
   ```bash
   git init
   ```

2. **Add Files**:
   ```bash
   git add .
   ```

3. **Commit Changes**:
   ```bash
   git commit -m "feat: initial commit - full-stack portfolio with CMS"
   ```

4. **Connect Remote Repository & Push**:
   Create a new blank repository on GitHub, then run:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

---

## 🌐 Database & Deployment Guidelines

This project supports **both** local SQLite (zero-configuration, file-based) and production-grade **PostgreSQL** out-of-the-box. The backend automatically switches to PostgreSQL when it detects the environment variables.

### Running with PostgreSQL (Local or Production)

To connect a PostgreSQL database (e.g., Neon.tech, Supabase, Render PostgreSQL, or AWS RDS):

1. Set the following environment variables in your `.env` file (or your hosting platform dashboard):
   ```env
   DB_TYPE=postgres
   DATABASE_URL=postgres://your_user:your_password@your_host:5432/your_database
   ```
2. Start the server:
   ```bash
   npm start
   ```
   *The server will automatically create the tables and seed them with the default projects on first connection.*

### Cloud Deployment (Render, Heroku, or Railway)

1. Create a PostgreSQL database instance on your cloud database provider (like Neon or Supabase).
2. Create a Web Service on your hosting provider (like Render or Heroku) and link it to your GitHub repository.
3. Configure the environment variables in the service dashboard:
   - `DB_TYPE` = `postgres`
   - `DATABASE_URL` = (Your database connection string)
   - `ADMIN_PASSCODE` = (A secure passcode for your admin portal)
4. Use the start command: `npm start` (it runs the node server automatically).

### Deployment on Serverless (Vercel or Netlify)

1. Since Vercel/Netlify are serverless, they spin down containers and do not persistent local files (SQLite will reset).
2. Connect a PostgreSQL database using `DB_TYPE=postgres` and `DATABASE_URL` so that data is persisted in the cloud database.
3. Deploy as a Node.js API function or use Vercel Serverless Functions. Refer to standard Express-on-Vercel setup guides for hosting.
