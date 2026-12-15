const mongoose = require('mongoose');
const MMTAlertSchema = new mongoose.Schema({
  log_id: String,
  severity: String,
  category: String,
  interface: String,
  timestamp: Number,
  sensor_id: String,
  status: String,
  classification: String,
  description: String,
  events: Array,
  raw: Object,
  parsed_at: String,
});
module.exports = mongoose.model('MMTAlert', MMTAlertSchema, 'mmtAlerts'); // Explicit collection name