const express = require("express");
const { getHoneypotEvents } = require("../controllers/honeypotController");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Honeypot
 *     description: Honeypot event ingestion and search
 * components:
 *   schemas:
 *     HoneypotEvent:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64e7b2f2c2a1e2a1b2c3d4e5
 *         timestamp:
 *           type: string
 *           format: date-time
 *           example: 2024-07-17T12:34:56Z
 *         attacker_ip:
 *           type: string
 *           example: 1.2.3.4
 *         event_type:
 *           type: string
 *           example: login_attempt
 *         details:
 *           type: string
 *           example: SSH login attempt with username 'root'
 */

/**
 * @swagger
 * /api/honeypot:
 *   get:
 *     summary: Get all honeypot events
 *     tags: [Honeypot]
 *     responses:
 *       200:
 *         description: List of honeypot events
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/HoneypotEvent'
 */
router.get("/", getHoneypotEvents);

module.exports = router;
