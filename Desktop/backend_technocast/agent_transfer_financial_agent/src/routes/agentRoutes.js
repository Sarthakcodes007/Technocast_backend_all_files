const express = require('express');
const router = express.Router();
const agentController = require('../controllers/agentController');

/**
 * @swagger
 * /analyze:
 *   post:
 *     summary: Analyze investment query
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *               geography:
 *                 type: string
 *               time_horizon:
 *                 type: string
 *     responses:
 *       200:
 *         description: Analysis result
 *       500:
 *         description: Server error
 */
router.post('/analyze', agentController.analyze);

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/health', agentController.health);

module.exports = router;
