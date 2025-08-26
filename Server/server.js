// server/index.js

const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config(); // ✅ Load environment variables from .env

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

const __dirname = path.resolve();

// Static frontend files (React build folder)
app.use(express.static(path.join(__dirname, '/Client/dist')));

// Fallback for React Router (Single Page App)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'Client','dist','index.html'));
});

// MySQL connection setup using dotenv values
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.error('MySQL connection failed:', err.stack);
        return;
    }
    console.log('✅ Connected to MySQL database.');
});

// API Routes
app.post('/insert', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    db.query('INSERT INTO f_ (name) VALUES (?)', [name], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json({ message: 'Inserted successfully', id: result.insertId });
    });
});

app.get('/list', (req, res) => {
    db.query('SELECT * FROM f_', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json(results);
    });
});

// Start server
app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});
