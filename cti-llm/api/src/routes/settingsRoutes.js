const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const adminOnly = require('../middleware/adminOnly');

/**
 * @swagger
 * tags:
 *   - name: Settings
 *     description: User and system settings management
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64e7b2f2c2a1e2a1b2c3d4e5
 *         username:
 *           type: string
 *           example: testuser
 *         role:
 *           type: string
 *           example: analyst
 *         email:
 *           type: string
 *           example: test@example.com
 *     ChangePassword:
 *       type: object
 *       required: [username, oldPassword, newPassword]
 *       properties:
 *         username:
 *           type: string
 *           example: testuser
 *         oldPassword:
 *           type: string
 *           example: OldPass123
 *         newPassword:
 *           type: string
 *           example: NewPass456
 */

/**
 * @swagger
 * /api/settings/:
 *   get:
 *     summary: Get system settings
 *     tags: [Settings]
 *     responses:
 *       200:
 *         description: System settings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
router.get('/', settingsController.getSettings);

/**
 * @swagger
 * /api/settings/:
 *   put:
 *     summary: Update system settings
 *     tags: [Settings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Updated settings
 */
router.put('/', settingsController.updateSettings);

/**
 * @swagger
 * /api/settings/users:
 *   get:
 *     summary: Get list of users
 *     tags: [Settings]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/users', settingsController.getUsers);

/**
 * @swagger
 * /api/settings/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Settings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.post('/users', adminOnly, settingsController.createUser);

/**
 * @swagger
 * /api/settings/users/change-password:
 *   post:
 *     summary: Change user password
 *     tags: [Settings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePassword'
 *     responses:
 *       200:
 *         description: Password changed
 */
router.post('/users/change-password', settingsController.changePassword);

/**
 * @swagger
 * /api/settings/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Settings]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: User ID
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete('/users/:id', adminOnly, settingsController.deleteUser);

module.exports = router;