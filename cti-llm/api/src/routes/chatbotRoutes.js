const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const ChatHistory = require('../models/ChatHistory'); // Add this line

/**
 * @swagger
 * tags:
 *   - name: Chatbot
 *     description: SOC assistant chatbot APIs for natural language security analysis and queries.
 * components:
 *   schemas:
 *     ChatbotQuestion:
 *       type: object
 *       required:
 *         - question
 *       properties:
 *         question:
 *           type: string
 *           description: The user's natural language question for the SOC assistant.
 *           example: What threats were detected last week?
 *     ChatbotResponse:
 *       type: object
 *       properties:
 *         answer:
 *           type: string
 *           description: The chatbot's answer to the user's question.
 *           example: No critical threats detected last week.
 */

/**
 * @swagger
 * /api/chatbot/ask:
 *   post:
 *     summary: Ask the SOC assistant chatbot a question
 *     description: |
 *       Send a natural language question to the SOC assistant chatbot. The chatbot will analyze your question using the local LLM and return a context-aware answer based on available CTI/SOC data.
 *     tags: [Chatbot]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChatbotQuestion'
 *           example:
 *             question: Show me all high-severity incidents from the last 24 hours.
 *     responses:
 *       200:
 *         description: Chatbot response with the answer to the user's question.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ChatbotResponse'
 *             examples:
 *               ExampleSuccess:
 *                 summary: Example chatbot answer
 *                 value:
 *                   answer: "There were 2 high-severity incidents in the last 24 hours: (1) Ransomware detected on host 10.0.0.5, (2) Multiple failed SSH logins from 8.8.8.8."
 *       400:
 *         description: Invalid input or missing question field.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid input: question is required."
 */
router.post('/ask', chatbotController.ask);

/**
 * @swagger
 * /api/chatbot/history:
 *   get:
 *     summary: Get the chat history of a user
 *     description: |
 *       Retrieve the conversation history of a user with the SOC assistant chatbot. This includes all questions asked and answers given in previous interactions.
 *     tags: [Chatbot]
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the user whose chat history is to be retrieved.
 *     responses:
 *       200:
 *         description: A list of messages in the user's chat history.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       question:
 *                         type: string
 *                         description: The question asked by the user.
 *                       answer:
 *                         type: string
 *                         description: The answer given by the chatbot.
 *       400:
 *         description: Invalid input or missing userId parameter.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid input: userId is required."
 */
router.get('/history', async (req, res) => {
  const userId = req.query.userId;
  const history = await ChatHistory.findOne({ userId });
  res.json({ history: history ? history.messages : [] });
});

/**
 * @swagger
 * /api/chatbot/clear-history:
 *   post:
 *     summary: Clear the chat history of a user
 *     description: |
 *       Clear the conversation history of a user with the SOC assistant chatbot. This will delete all questions and answers in the user's previous interactions.
 *     tags: [Chatbot]
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the user whose chat history is to be cleared.
 *     responses:
 *       200:
 *         description: Success message indicating that the chat history has been cleared.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Chat history cleared successfully."
 *       400:
 *         description: Invalid input or missing userId parameter.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid input: userId is required."
 */
router.post('/clear-history', chatbotController.clearChatHistory);

module.exports = router;