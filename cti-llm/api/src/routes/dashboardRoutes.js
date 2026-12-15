const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Dashboard analytics and summary APIs
 */

/**
 * @swagger
 * /api/dashboard/stats:
 *   get:
 *     summary: Get dashboard statistics
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard statistics
 */
router.get('/stats', dashboardController.getStats);

/**
 * @swagger
 * /api/dashboard/logs-over-time:
 *   get:
 *     summary: Get logs over time
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Logs over time
 */
router.get('/logs-over-time', dashboardController.getLogsOverTime);

/**
 * @swagger
 * /api/dashboard/alerts-by-severity:
 *   get:
 *     summary: Get alerts by severity
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Alerts by severity
 */
router.get('/alerts-by-severity', dashboardController.getAlertsBySeverity);

/**
 * @swagger
 * /api/dashboard/top-dangerous-ips:
 *   get:
 *     summary: Get top dangerous IPs
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: List of top dangerous IPs
 */
router.get('/top-dangerous-ips', dashboardController.getTopDangerousIPs);

/**
 * @swagger
 * components:
 *   schemas:
 *     HighlightEvent:
 *       type: object
 *       properties:
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: Time of the event
 *           example: "2025-07-17T09:00:00Z"
 *         type:
 *           type: string
 *           description: Type of event
 *           example: "intrusion"
 *         description:
 *           type: string
 *           description: Event description
 *           example: "Multiple failed SSH login attempts detected"
 *         severity:
 *           type: string
 *           description: Severity level
 *           example: "high"
 */

/**
 * @swagger
 * /api/dashboard/highlight-events:
 *   get:
 *     summary: Get highlight events
 *     description: Returns a list of recent highlight security events for the dashboard.
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: List of highlight events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/HighlightEvent'
 *             examples:
 *               sample:
 *                 summary: Example response
 *                 value:
 *                   - timestamp: "2025-07-17T09:00:00Z"
 *                     type: "intrusion"
 *                     description: "Multiple failed SSH login attempts detected"
 *                     severity: "high"
 *                   - timestamp: "2025-07-17T08:45:00Z"
 *                     type: "malware"
 *                     description: "Malware detected on endpoint 10.0.0.5"
 *                     severity: "critical"
 */
router.get('/highlight-events', dashboardController.getHighlightEvents);

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get dashboard summary
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard summary data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_iocs:
 *                   type: integer
 *                   example: 123
 *                 total_logs:
 *                   type: integer
 *                   example: 4567
 *                 total_users:
 *                   type: integer
 *                   example: 12
 */

module.exports = router;