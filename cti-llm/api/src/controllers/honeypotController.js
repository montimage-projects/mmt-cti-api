const mongoose = require("mongoose");

/**
 * Get the latest 100 honeypot events, sorted by timestamp (most recent first).
 * Responds with an array of event objects.
 */
const getHoneypotEvents = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const collection = db.collection("honeypotEvents");
    const events = await collection.find().sort({ timestamp: -1 }).limit(100).toArray();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getHoneypotEvents };