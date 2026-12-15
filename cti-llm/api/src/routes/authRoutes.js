const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: User authentication and registration APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     UserLogin:
 *       type: object
 *       required:
 *         - username
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           description: The user's username
 *           example: testuser
 *         password:
 *           type: string
 *           description: The user's password
 *           example: TestPass
 *     UserRegister:
 *       type: object
 *       required:
 *         - username
 *         - password
 *         - email
 *       properties:
 *         username:
 *           type: string
 *           description: Unique username for the user
 *           example: testuser
 *         password:
 *           type: string
 *           description: Password for the user account
 *           example: TestPass
 *         email:
 *           type: string
 *           description: User's email address
 *           example: test@example.com
 *         role:
 *           type: string
 *           description: Role of the user (e.g., admin, analyst)
 *           example: analyst
 *     AuthResponse:
 *       type: object
 *       properties:
 *         token:
 *           type: string
 *           description: JWT token for authentication
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user:
 *           type: object
 *           properties:
 *             username:
 *               type: string
 *               example: testuser
 *             role:
 *               type: string
 *               example: analyst
 *             email:
 *               type: string
 *               example: test@example.com
 *   examples:
 *     RegisterSuccess:
 *       summary: Registration successful
 *       value:
 *         message: User registered
 *     LoginSuccess:
 *       summary: Login successful
 *       value:
 *         token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user:
 *           username: testuser
 *           role: analyst
 *           email: test@example.com
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Create a new user account. Username and email must be unique.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserRegister'
 *           example:
 *             username: testuser
 *             password: TestPass
 *             email: test@example.com
 *             role: analyst
 *     responses:
 *       200:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: User registered
 *       400:
 *         description: User already exists or invalid input
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: User exists
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login and get JWT token
 *     description: Authenticate user and receive a JWT token for future requests.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserLogin'
 *           example:
 *             username: testuser
 *             password: TestPass
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token and user info
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *             examples:
 *               LoginSuccess:
 *                 $ref: '#/components/examples/LoginSuccess'
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid input
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid credentials
 */

// Register
router.post('/register', async (req, res) => {
  const { username, password, role, email } = req.body;
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    (role && typeof role !== 'string') ||
    (email && typeof email !== 'string')
  ) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const existing = await User.findOne({ username });
  if (existing) return res.status(400).json({ error: 'User exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = new User({ username, password: hash, role, email });
  await user.save();
  res.json({ message: 'User registered' });
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { username: user.username, role: user.role, email: user.email } });
});

module.exports = router;