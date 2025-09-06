const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'journal-secret-key',
  resave: false,
  saveUninitialized: false
}));
app.use(express.static(path.join(__dirname)));

// Database setup
const db = new sqlite3.Database('./journal.db');
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    content TEXT,
    date TEXT
  )`);
});

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'user' && password === 'pass') {
    req.session.loggedIn = true;
    res.json({ success: true });
  } else {
    res.json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/dashboard', (req, res) => {
  if (req.session.loggedIn) {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
  } else {
    res.redirect('/');
  }
});

app.get('/entries', (req, res) => {
  if (!req.session.loggedIn) return res.status(401).json({ error: 'Not logged in' });
  db.all('SELECT * FROM entries ORDER BY date DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/entries', (req, res) => {
  if (!req.session.loggedIn) return res.status(401).json({ error: 'Not logged in' });
  const { title, content } = req.body;
  const date = new Date().toISOString();
  db.run('INSERT INTO entries (title, content, date) VALUES (?, ?, ?)', [title, content, date], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
