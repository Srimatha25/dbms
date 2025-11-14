const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
// NEW: Load environment variables (e.g., JWT secret)
require('dotenv').config();
// NEW: Auth libraries
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// NEW: JWT Secret (set JWT_SECRET in .env for production)
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_dev_secret';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// NEW: Simple validators for signup/login
function isValidEmail(email) {
    return /.+@.+\..+/.test(String(email).toLowerCase());
}

function isValidPassword(password) {
    return typeof password === 'string' && password.length >= 6;
}

function isValidUsername(username) {
    return typeof username === 'string' && username.trim().length >= 3;
}

// NEW: Auth middleware - strict (requires valid token)
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Authorization token missing' });
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = { id: payload.id, email: payload.email };
        next();
    } catch (e) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// NEW: Optional auth middleware (does not block when token missing)
function optionalAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (token) {
        try {
            const payload = jwt.verify(token, JWT_SECRET);
            req.user = { id: payload.id, email: payload.email };
        } catch (_) {
            // Ignore invalid token in optional auth
        }
    }
    next();
}

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Your MySQL username
    password: 'Jaimaruthi@1947', // ⚠️ REPLACE WITH YOUR ACTUAL MySQL PASSWORD
    database: 'disorder_and_remedies'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// NEW: Use shared pool from database.js (ensures tables exist on startup)
const { pool: dbPool } = require('./database');

// NEW: Helper to save search history (promise-based)
async function saveSearchHistory(userId, query) {
    if (!userId || !query) return;
    try {
        await dbPool.query(
            'INSERT INTO search_history (user_id, query) VALUES (?, ?)',
            [userId, String(query).slice(0, 500)]
        );
    } catch (_) {
        // ignore logging errors
    }
}

// API Routes

// Search for diseases by name or symptom
// UPDATED: Attach optionalAuth to log user searches
app.get('/api/search', optionalAuth, (req, res) => {
    const searchTerm = req.query.q;

    if (!searchTerm) {
        return res.status(400).json({ error: 'Search term required' });
    }

    const query = `
        SELECT DISTINCT d.id, d.name, d.description, d.severity
        FROM diseases d
        LEFT JOIN disease_symptoms ds ON d.id = ds.disease_id
        LEFT JOIN symptoms s ON ds.symptom_id = s.id
        WHERE d.name LIKE ? OR s.name LIKE ? OR d.description LIKE ?
        LIMIT 20
    `;

    const searchPattern = `%${searchTerm}%`;

    db.query(query, [searchPattern, searchPattern, searchPattern], (err, results) => {
        if (err) {
            console.error('Search error:', err);
            return res.status(500).json({ error: 'Search failed' });
        }
        // NEW: Log search history for authenticated users
        if (req.user && searchTerm) {
            saveSearchHistory(req.user.id, searchTerm);
        }
        res.json(results);
    });
});

// Get complete information for a specific disease
app.get('/api/disease/:id', (req, res) => {
    const diseaseId = req.params.id;

    // Get disease info
    const diseaseQuery = 'SELECT * FROM diseases WHERE id = ?';

    // Get symptoms
    const symptomsQuery = `
        SELECT s.* FROM symptoms s
        INNER JOIN disease_symptoms ds ON s.id = ds.symptom_id
        WHERE ds.disease_id = ?
    `;

    // Get remedies
    const remediesQuery = `
        SELECT r.*, dr.effectiveness FROM remedies r
        INNER JOIN disease_remedies dr ON r.id = dr.remedy_id
        WHERE dr.disease_id = ?
    `;

    // Get health tips
    const healthTipsQuery = `
        SELECT ht.* FROM health_tips ht
        INNER JOIN disease_health_tips dht ON ht.id = dht.health_tip_id
        WHERE dht.disease_id = ?
    `;

    // Get prevention
    const preventionQuery = `
        SELECT p.* FROM prevention p
        INNER JOIN disease_prevention dp ON p.id = dp.prevention_id
        WHERE dp.disease_id = ?
    `;

    db.query(diseaseQuery, [diseaseId], (err, diseaseResults) => {
        if (err || diseaseResults.length === 0) {
            return res.status(404).json({ error: 'Disease not found' });
        }

        const disease = diseaseResults[0];

        db.query(symptomsQuery, [diseaseId], (err, symptoms) => {
            db.query(remediesQuery, [diseaseId], (err, remedies) => {
                db.query(healthTipsQuery, [diseaseId], (err, healthTips) => {
                    db.query(preventionQuery, [diseaseId], (err, prevention) => {
                        res.json({
                            disease,
                            symptoms: symptoms || [],
                            remedies: remedies || [],
                            healthTips: healthTips || [],
                            prevention: prevention || []
                        });
                    });
                });
            });
        });
    });
});

// Get all diseases (for browsing)
app.get('/api/diseases', (req, res) => {
    const query = 'SELECT id, name, description, severity FROM diseases ORDER BY name';

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch diseases' });
        }
        res.json(results);
    });
});

// Get all symptoms
app.get('/api/symptoms', (req, res) => {
    const query = 'SELECT * FROM symptoms ORDER BY name';

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to fetch symptoms' });
        }
        res.json(results);
    });
});

// Search by symptom
// UPDATED: Attach optionalAuth to log user searches
app.get('/api/search-by-symptom/:symptomId', optionalAuth, (req, res) => {
    const symptomId = req.params.symptomId;

    const query = `
        SELECT DISTINCT d.id, d.name, d.description, d.severity
        FROM diseases d
        INNER JOIN disease_symptoms ds ON d.id = ds.disease_id
        WHERE ds.symptom_id = ?
    `;

    db.query(query, [symptomId], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Search failed' });
        }
        // NEW: Log search history for authenticated users
        if (req.user) {
            saveSearchHistory(req.user.id, `symptomId:${symptomId}`);
        }
        res.json(results);
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// NEW: Signup route
app.post('/api/signup', (req, res) => {
    const { username, email, password } = req.body || {};
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });
    if (!isValidPassword(password)) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (!isValidUsername(username)) return res.status(400).json({ error: 'Username must be at least 3 characters' });

    const checkEmail = 'SELECT id FROM users WHERE email = ? LIMIT 1';
    db.query(checkEmail, [email], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (rows && rows.length > 0) return res.status(409).json({ error: 'Email already registered' });

        const hashed = bcrypt.hashSync(password, 10);
        const insertUser = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
        db.query(insertUser, [username.trim(), email.trim().toLowerCase(), hashed], (err2, result) => {
            if (err2) {
                console.error('Signup error:', err2);
                return res.status(500).json({ error: 'Failed to create user' });
            }
            return res.json({ message: 'Signup successful' });
        });
    });
});

// NEW: Login route
app.post('/api/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });
    if (!isValidPassword(password)) return res.status(400).json({ error: 'Invalid password' });

    const getUser = 'SELECT id, email, username, password FROM users WHERE email = ? LIMIT 1';
    db.query(getUser, [email.trim().toLowerCase()], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!rows || rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
        const user = rows[0];
        const match = bcrypt.compareSync(password, user.password);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email, username: user.username } });
    });
});

// NEW: Example protected route
app.get('/api/private', authenticate, (req, res) => {
    res.json({ message: 'Access granted', user: req.user });
});

// NEW: Fetch logged-in user search history (newest first) — promise-based
async function getUserHistory(req, res) {
    try {
        const [rows] = await dbPool.query(
            'SELECT id, query, created_at FROM search_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
            [req.user.id]
        );
        return res.json(rows || []);
    } catch (e) {
        return res.status(500).json({ error: 'Failed to fetch history' });
    }
}
// Route style compatibility: keep /api/history and provide /api/user/history + /user/history
app.get('/api/history', authenticate, getUserHistory);
app.get('/api/user/history', authenticate, getUserHistory);
app.get('/user/history', authenticate, getUserHistory);

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});