require('dotenv').config();

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const users = require('./users');
const authenticate = require('./middleware/auth');

const app = express();
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: 'Too many login attempts'
});

let activeSessions = {};
let resetTokens = {};

// Register
app.post('/register', async (req, res) => {
  const { username, password } = req.body;

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).json({ error: 'User exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = {
    id: users.length + 1,
    username,
    passwordHash,
    role: 'user',
    lastLogin: null
  };

  users.push(user);

  res.json({ message: 'User registered' });
});

// Login
app.post('/login', limiter, async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    console.log('Login failed: user not found');
    return res.status(400).json({ error: 'Invalid credentials' });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    console.log('Login failed: wrong password');
    return res.status(400).json({ error: 'Invalid credentials' });
  }

  if (activeSessions[user.id]) {
    return res.status(400).json({ error: 'Already logged in' });
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  activeSessions[user.id] = token;
  user.lastLogin = new Date();

  console.log(`User ${username} logged in`);

  res.json({ token });
});

// Logout
app.post('/logout', authenticate, (req, res) => {
  delete activeSessions[req.user.userId];
  res.json({ message: 'Logged out' });
});

// Admin route
app.get('/admin', authenticate, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  res.json({ message: 'Admin panel' });
});

// Profile
app.get('/profile', authenticate, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);

  res.json({
    username: user.username.replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    role: user.role
  });
});

// Password reset request
app.post('/reset-request', (req, res) => {
  const { username } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ error: 'User not found' });

  const token = Math.random().toString(36).substring(2);
  resetTokens[token] = user.id;

  res.json({ resetToken: token });
});

// Password reset
app.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  const userId = resetTokens[token];
  if (!userId) return res.status(400).json({ error: 'Invalid token' });

  const user = users.find(u => u.id === userId);
  user.passwordHash = await bcrypt.hash(newPassword, 10);

  delete resetTokens[token];

  res.json({ message: 'Password updated' });
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});