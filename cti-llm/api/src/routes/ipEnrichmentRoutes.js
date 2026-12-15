const express = require('express');
const router = express.Router();
const ipEnrichmentController = require('../controllers/ipEnrichmentController');

/**
 * @swagger
 * tags:
 *   - name: IP Enrichment
 *     description: Automated IP enrichment APIs for threat intelligence and reputation checks.
 * components:
 *   schemas:
 *     IPEnrichmentRequest:
 *       type: object
 *       required: [ip]
 *       properties:
 *         ip:
 *           type: string
 *           description: The IP address to enrich.
 *           example: 8.8.8.8
 *     IPEnrichmentResult:
 *       type: object
 *       properties:
 *         ip:
 *           type: string
 *           description: The enriched IP address.
 *           example: 8.8.8.8
 *         reputation:
 *           type: string
 *           description: Reputation of the IP (e.g., benign, suspicious, malicious).
 *           example: malicious
 *         sources:
 *           type: array
 *           description: Data sources used for enrichment.
 *           items:
 *             type: string
 *           example: ["AbuseIPDB", "VirusTotal"]
 */

/**
 * @swagger
 * /api/ip-enrichment/lookup:
 *   get:
 *     summary: Lookup enrichment info for an IP (query param)
 *     description: Lookup reputation and enrichment info for a specific IP address using a query parameter.
 *     tags: [IP Enrichment]
 *     parameters:
 *       - in: query
 *         name: ip
 *         schema:
 *           type: string
 *         required: true
 *         description: IP address to lookup
 *     responses:
 *       200:
 *         description: Enrichment info for the IP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/IPEnrichmentResult'
 *             examples:
 *               ExampleLookup:
 *                 value:
 *                   ip: "8.8.8.8"
 *                   reputation: "malicious"
 *                   sources: ["AbuseIPDB", "VirusTotal"]
 */
router.get('/lookup', ipEnrichmentController.lookupIP);

/**
 * @swagger
 * /api/ip-enrichment:
 *   get:
 *     summary: Get list of all enriched IPs
 *     description: Retrieve a list of all IP addresses that have been enriched.
 *     tags: [IP Enrichment]
 *     responses:
 *       200:
 *         description: List of enriched IPs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/IPEnrichmentResult'
 *             examples:
 *               ExampleEnrichedIPs:
 *                 value:
 *                   - ip: "8.8.8.8"
 *                     reputation: "malicious"
 *                     sources: ["AbuseIPDB", "VirusTotal"]
 *                   - ip: "1.2.3.4"
 *                     reputation: "benign"
 *                     sources: ["IPInfo"]
 */
router.get('/', ipEnrichmentController.getEnrichedIPs);

/**
 * @swagger
 * /api/ip-enrichment/{ip}:
 *   get:
 *     summary: Get enrichment detail for an IP (path param)
 *     description: Retrieve detailed enrichment and reputation info for a specific IP address.
 *     tags: [IP Enrichment]
 *     parameters:
 *       - in: path
 *         name: ip
 *         schema:
 *           type: string
 *         required: true
 *         description: IP address
 *     responses:
 *       200:
 *         description: Enrichment detail for the IP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/IPEnrichmentResult'
 *             examples:
 *               ExampleEnrichmentDetail:
 *                 value:
 *                   ip: "8.8.8.8"
 *                   reputation: "malicious"
 *                   sources: ["AbuseIPDB", "VirusTotal"]
 */
router.get('/:ip', ipEnrichmentController.getEnrichedIPDetail);

/**
 * @swagger
 * /api/ip-enrichment:
 *   post:
 *     summary: Enrich an IP address
 *     description: Submit an IP address for enrichment and reputation analysis.
 *     tags: [IP Enrichment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IPEnrichmentRequest'
 *           example:
 *             ip: 8.8.8.8
 *     responses:
 *       200:
 *         description: Enrichment result for the submitted IP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/IPEnrichmentResult'
 *             examples:
 *               ExampleEnrichmentResult:
 *                 value:
 *                   ip: "8.8.8.8"
 *                   reputation: "malicious"
 *                   sources: ["AbuseIPDB", "VirusTotal"]
 *       400:
 *         description: Invalid input or missing IP field
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid input: ip is required."
 */

module.exports = router;