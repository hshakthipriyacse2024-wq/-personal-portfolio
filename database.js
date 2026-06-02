const sqlite3 = require('sqlite3').verbose();
const { Pool } = require('pg');
const path = require('path');

// Auto-detect DB type
const DB_TYPE = (process.env.DB_TYPE || '').toLowerCase() === 'postgres' || 
                 (process.env.DATABASE_URL || '').startsWith('postgres') 
                 ? 'postgres' : 'sqlite';

let sqliteDb = null;
let pgPool = null;

if (DB_TYPE === 'postgres') {
  console.log('Connecting to PostgreSQL database...');
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
  pgPool.on('error', (err) => {
    console.error('PostgreSQL unexpected error on idle client:', err);
  });
  initializeDatabase();
} else {
  const dbPath = path.resolve(__dirname, 'portfolio.db');
  console.log(`Connecting to SQLite database at: ${dbPath}`);
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening SQLite database:', err.message);
    } else {
      console.log('Connected to the SQLite database.');
      initializeDatabase();
    }
  });
}

function translateQuery(sql) {
  if (DB_TYPE !== 'postgres') return sql;
  let index = 1;
  return sql.replace(/\?/g, () => `$${index++}`);
}

async function initializeDatabase() {
  try {
    if (DB_TYPE === 'postgres') {
      // Create tables for PostgreSQL
      await pgPool.query(`
        CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          category VARCHAR(100) NOT NULL,
          technologies VARCHAR(255) NOT NULL,
          image_url TEXT NOT NULL,
          live_url VARCHAR(255),
          github_url VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await pgPool.query(`
        CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          subject VARCHAR(255) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      // Check if projects table is empty to seed it
      const countResult = await pgPool.query('SELECT COUNT(*) AS count FROM projects');
      const count = parseInt(countResult.rows[0].count, 10);
      if (count === 0) {
        console.log('Seeding PostgreSQL database with default projects...');
        const seedQueries = [
          {
            sql: `INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            params: [
              'DevFlow - Developer Q&A Portal',
              'A full-stack question and answer platform for developers. Includes features like voting, reputation points, search, tags, and rich text formatting.',
              'Fullstack',
              'React, Node.js, Express, SQLite, CSS Modules',
              'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60',
              'https://devflow-demo.example.com',
              'https://github.com/developer/devflow'
            ]
          },
          {
            sql: `INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            params: [
              'FinVision - Personal Finance Dashboard',
              'An elegant interactive dashboard for personal budgeting and wealth tracking. Integrates Chart.js for real-time cost analysis and financial projections.',
              'Frontend',
              'HTML5, Vanilla CSS3, Javascript, Chart.js, LocalStorage',
              'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60',
              'https://finvision.example.com',
              'https://github.com/developer/finvision'
            ]
          },
          {
            sql: `INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            params: [
              'CloudKeep - API Gateway & Cloud Storage',
              'A secure microservice server facilitating file uploads, AWS S3 storage interfaces, JWT authorization, request throttling, and comprehensive api-logging.',
              'Backend',
              'Node.js, Express, AWS S3 SDK, JSON Web Tokens, SQLite',
              'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&auto=format&fit=crop&q=60',
              '',
              'https://github.com/developer/cloudkeep'
            ]
          },
          {
            sql: `INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            params: [
              'Zenith - Modern E-Commerce Platform',
              'A state-of-the-art storefront with complete checkout flow integration, client cart management, dynamic product grids, and an administration dashboard.',
              'Fullstack',
              'React.js, Node.js, Stripe API, Express, Tailwind CSS',
              'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60',
              'https://zenith-store.example.com',
              'https://github.com/developer/zenith'
            ]
          }
        ];
        
        for (const query of seedQueries) {
          await pgPool.query(query.sql, query.params);
        }
        console.log('PostgreSQL Database seeded successfully.');
      }
    } else {
      // Create tables for SQLite
      sqliteDb.serialize(() => {
        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            technologies TEXT NOT NULL,
            image_url TEXT NOT NULL,
            live_url TEXT,
            github_url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        sqliteDb.get('SELECT COUNT(*) AS count FROM projects', (err, row) => {
          if (err) {
            console.error('Error checking database size:', err.message);
            return;
          }
          if (row.count === 0) {
            console.log('Seeding SQLite database with default projects...');
            const stmt = sqliteDb.prepare(`
              INSERT INTO projects (title, description, category, technologies, image_url, live_url, github_url)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `);

            stmt.run(
              'DevFlow - Developer Q&A Portal',
              'A full-stack question and answer platform for developers. Includes features like voting, reputation points, search, tags, and rich text formatting.',
              'Fullstack',
              'React, Node.js, Express, SQLite, CSS Modules',
              'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60',
              'https://devflow-demo.example.com',
              'https://github.com/developer/devflow'
            );

            stmt.run(
              'FinVision - Personal Finance Dashboard',
              'An elegant interactive dashboard for personal budgeting and wealth tracking. Integrates Chart.js for real-time cost analysis and financial projections.',
              'Frontend',
              'HTML5, Vanilla CSS3, Javascript, Chart.js, LocalStorage',
              'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60',
              'https://finvision.example.com',
              'https://github.com/developer/finvision'
            );

            stmt.run(
              'CloudKeep - API Gateway & Cloud Storage',
              'A secure microservice server facilitating file uploads, AWS S3 storage interfaces, JWT authorization, request throttling, and comprehensive api-logging.',
              'Backend',
              'Node.js, Express, AWS S3 SDK, JSON Web Tokens, SQLite',
              'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&auto=format&fit=crop&q=60',
              '',
              'https://github.com/developer/cloudkeep'
            );

            stmt.run(
              'Zenith - Modern E-Commerce Platform',
              'A state-of-the-art storefront with complete checkout flow integration, client cart management, dynamic product grids, and an administration dashboard.',
              'Fullstack',
              'React.js, Node.js, Stripe API, Express, Tailwind CSS',
              'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60',
              'https://zenith-store.example.com',
              'https://github.com/developer/zenith'
            );

            stmt.finalize();
            console.log('SQLite Database seeded successfully.');
          }
        });
      });
    }
  } catch (error) {
    console.error('Error during database initialization:', error);
  }
}

// Unified Database Helper wrapping SQLite and PostgreSQL queries
const dbQuery = {
  all(sql, params = []) {
    if (DB_TYPE === 'postgres') {
      return pgPool.query(translateQuery(sql), params).then(res => res.rows);
    } else {
      return new Promise((resolve, reject) => {
        sqliteDb.all(sql, params, (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });
    }
  },

  get(sql, params = []) {
    if (DB_TYPE === 'postgres') {
      return pgPool.query(translateQuery(sql), params).then(res => res.rows[0]);
    } else {
      return new Promise((resolve, reject) => {
        sqliteDb.get(sql, params, (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      });
    }
  },

  run(sql, params = []) {
    if (DB_TYPE === 'postgres') {
      let pgSql = translateQuery(sql);
      const isInsert = pgSql.trim().toUpperCase().startsWith('INSERT');
      if (isInsert) {
        pgSql += ' RETURNING id';
      }
      return pgPool.query(pgSql, params).then(res => {
        return {
          id: isInsert && res.rows[0] ? res.rows[0].id : null,
          changes: res.rowCount
        };
      });
    } else {
      return new Promise((resolve, reject) => {
        sqliteDb.run(sql, params, function (err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, changes: this.changes });
        });
      });
    }
  }
};

module.exports = dbQuery;
