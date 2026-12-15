const express = require('express');
const router = express.Router();
const iocController = require('../controllers/iocController');

/**
 * @swagger
 * tags:
 *   - name: IOC
 *     description: Indicator of Compromise (IOC) management and enrichment APIs.
 * components:
 *   schemas:
 *     IOC:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Unique IOC ID
 *           example: 64e7b2f2c2a1e2a1b2c3d4e5
 *         type:
 *           type: string
 *           description: IOC type (e.g., ip, domain, hash)
 *           example: ip
 *         value:
 *           type: string
 *           description: IOC value (e.g., IP address, domain name, hash)
 *           example: 8.8.8.8
 *         threat_level:
 *           type: string
 *           description: Threat level (e.g., low, medium, high, critical)
 *           example: high
 *         tags:
 *           type: array
 *           description: Tags describing the IOC
 *           items:
 *             type: string
 *           example: ["malware", "botnet"]
 *     DangerousIP:
 *       type: object
 *       properties:
 *         ip:
 *           type: string
 *           description: Dangerous IP address
 *           example: 8.8.8.8
 *         reason:
 *           type: string
 *           description: Reason why the IP is considered dangerous
 *           example: "Listed on AbuseIPDB for brute force attacks"
 *         threat_level:
 *           type: string
 *           description: Threat level
 *           example: critical
 *     WeakCredential:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Credential ID
 *           example: 64e7b2f2c2a1e2a1b2c3d4e5
 *         username:
 *           type: string
 *           description: Username with weak credential
 *           example: admin
 *         password:
 *           type: string
 *           description: Weak password
 *           example: admin123
 *         source:
 *           type: string
 *           description: Source of detection
 *           example: honeypot
 */

/**
 * @swagger
 * /api/ioc:
 *   get:
 *     summary: Get all IOCs
 *     description: Retrieve a list of all Indicators of Compromise (IOCs) in the system.
 *     tags: [IOC]
 *     responses:
 *       200:
 *         description: List of IOCs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/IOC'
 *             examples:
 *               ExampleIOCs:
 *                 value:
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e5"
 *                     type: "ip"
 *                     value: "8.8.8.8"
 *                     threat_level: "high"
 *                     tags: ["malware", "botnet"]
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e6"
 *                     type: "domain"
 *                     value: "malicious.com"
 *                     threat_level: "medium"
 *                     tags: ["phishing"]
 */

/**
 * @swagger
 * /api/ioc/dangerous-ips:
 *   get:
 *     summary: Get list of dangerous IPs
 *     description: Retrieve a list of IP addresses flagged as dangerous.
 *     tags: [IOC]
 *     responses:
 *       200:
 *         description: List of dangerous IPs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/DangerousIP'
 *             examples:
 *               ExampleDangerousIPs:
 *                 value:
 *                   - ip: "8.8.8.8"
 *                     reason: "Listed on AbuseIPDB for brute force attacks"
 *                     threat_level: "critical"
 *                   - ip: "1.2.3.4"
 *                     reason: "Detected in honeypot logs"
 *                     threat_level: "high"
 */
router.get('/dangerous-ips', iocController.getDangerousIPs);

/**
 * @swagger
 * /api/ioc/dangerous-ips/{ip}:
 *   get:
 *     summary: Get detail of a dangerous IP
 *     description: Retrieve detailed information about a specific dangerous IP address.
 *     tags: [IOC]
 *     parameters:
 *       - in: path
 *         name: ip
 *         schema:
 *           type: string
 *         required: true
 *         description: IP address to query
 *     responses:
 *       200:
 *         description: Dangerous IP detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DangerousIP'
 *             examples:
 *               ExampleDangerousIPDetail:
 *                 value:
 *                   ip: "8.8.8.8"
 *                   reason: "Listed on AbuseIPDB for brute force attacks"
 *                   threat_level: "critical"
 */
router.get('/dangerous-ips/:ip', iocController.getDangerousIPDetail);

/**
 * @swagger
 * /api/ioc/weak-credentials:
 *   get:
 *     summary: Get list of weak credentials
 *     description: Retrieve a list of detected weak credentials.
 *     tags: [IOC]
 *     responses:
 *       200:
 *         description: List of weak credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/WeakCredential'
 *             examples:
 *               ExampleWeakCredentials:
 *                 value:
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e5"
 *                     username: "admin"
 *                     password: "admin123"
 *                     source: "honeypot"
 *                   - _id: "64e7b2f2c2a1e2a1b2c3d4e6"
 *                     username: "guest"
 *                     password: "guest"
 *                     source: "logs"
 */
router.get('/weak-credentials', iocController.getWeakCredentials);

/**
 * @swagger
 * /api/ioc/weak-credentials/{id}:
 *   get:
 *     summary: Get detail of a weak credential
 *     description: Retrieve detailed information about a specific weak credential by its ID.
 *     tags: [IOC]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Credential ID
 *     responses:
 *       200:
 *         description: Weak credential detail
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/WeakCredential'
 *             examples:
 *               ExampleWeakCredentialDetail:
 *                 value:
 *                   _id: "64e7b2f2c2a1e2a1b2c3d4e5"
 *                   username: "admin"
 *                   password: "admin123"
 *                   source: "honeypot"
 */
router.get('/weak-credentials/:id', iocController.getWeakCredentialDetail);

module.exports = router;