const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logsController');

/**
 * @swagger
 * tags:
 *   - name: Logs
 *     description: Security log ingestion, search, and detail retrieval APIs.
 * components:
 *   schemas:
 *     LogEntry:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Unique log entry ID
 *           example: 64e7b2f2c2a1e2a1b2c3d4e5
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: Time the log was recorded
 *           example: 2024-07-17T12:34:56Z
 *         source:
 *           type: string
 *           description: Source of the log (e.g., firewall, honeypot, app)
 *           example: firewall
 *         message:
 *           type: string
 *           description: Log message or event description
 *           example: Blocked suspicious IP 8.8.8.8
 */

/**
 * @swagger
 * /api/logs:
 *   get:
 *     summary: Get all logs
 *     description: Retrieve a list of all security logs from all sources.
 *     tags: [Logs]
 *     responses:
 *       200:
 *         description: List of logs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/LogEntry'
 *             examples:
 *               ExampleLogs:
 *                 value:
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e5"
 *                     timestamp: "2024-07-17T12:34:56Z"
 *                     source: "firewall"
 *                     message: "Blocked suspicious IP 8.8.8.8"
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e6"
 *                     timestamp: "2024-07-17T13:00:00Z"
 *                     source: "honeypot"
 *                     message: "SSH login attempt from 1.2.3.4"
 */

/**
 * @swagger
 * /api/logs/app:
 *   get:
 *     summary: Get application logs
 *     description: Retrieve a list of application-specific logs.
 *     tags: [Logs]
 *     responses:
 *       200:
 *         description: List of app logs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/LogEntry'
 */

/**
 * @swagger
 * /api/logs/app/{id}:
 *   get:
 *     summary: Get detail of an application log
 *     description: Retrieve detailed information about a specific application log entry by its ID.
 *     tags: [Logs]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Log ID
 *     responses:
 *       200:
 *         description: App log detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LogEntry'
 */

/**
 * @swagger
 * /api/logs/honeypot:
 *   get:
 *     summary: Get honeypot logs
 *     description: Retrieve a list of honeypot logs.
 *     tags: [Logs]
 *     responses:
 *       200:
 *         description: List of honeypot logs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/LogEntry'
 */

/**
 * @swagger
 * /api/logs/honeypot/{id}:
 *   get:
 *     summary: Get detail of a honeypot log
 *     description: Retrieve detailed information about a specific honeypot log entry by its ID.
 *     tags: [Logs]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Log ID
 *     responses:
 *       200:
 *         description: Honeypot log detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LogEntry'
 */

router.get('/', logsController.getLogs);
router.get('/app', logsController.getAppLogs);
router.get('/app/:id', logsController.getAppLogDetail);
router.get('/honeypot', logsController.getHoneypotLogs);
router.get('/honeypot/:id', logsController.getHoneypotLogDetail);

module.exports = router;