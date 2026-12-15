// File: backend/app.js
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongooseConfig = require('./config/mongoose');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const rateLimit = require('express-rate-limit');
const auth = require('./middleware/auth');

dotenv.config();
const app = express();

// Add this line near the top of your app initialization
app.set('trust proxy', 1);

// Then your existing rate limiter code
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests, please try again later.',
});
app.use(limiter);

app.use(cors());
app.use(express.json());
app.get("/", (req, res) => res.send("CTI Backend is running..."));
app.get('/health', (req, res) => res.sendStatus(200));

// Swagger setup (unchanged)
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: { title: 'CTI Platform API', version: '1.0.0' },
  },
  apis: ['./src/routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Connect to MongoDB before starting the server
mongooseConfig.connect()
  .then(() => {
    console.log("Connected to MongoDB (Mongoose)");

    // Public routes
    app.use('/api/auth', require('./routes/authRoutes'));

    // Require authentication for all other API routes
    app.use('/api', auth);

    // Protected routes
    app.use('/api/settings', require('./routes/settingsRoutes'));
    app.use('/api/ioc', require('./routes/iocRoutes'));
    app.use('/api/logs', require('./routes/logsRoutes'));
    app.use('/api/chatbot', require('./routes/chatbotRoutes'));
    app.use('/api/ip-enrichment', require('./routes/ipEnrichmentRoutes'));
    app.use('/api/dashboard', require('./routes/dashboardRoutes'));
    app.use('/api/honeypot', require('./routes/honeypotRoutes'));
    app.use('/api/quota', require('./routes/quotaRoutes'));

    // Example protected route
    app.get('/api/protected', auth, (req, res) => {
      res.json({ message: `Hello, ${req.user.id}` });
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  });

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});
