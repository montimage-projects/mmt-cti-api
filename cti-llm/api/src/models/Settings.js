const mongoose = require('mongoose');
const SettingsSchema = new mongoose.Schema({
  abuseipdb_key: String,
  shodan_key: String,
  virustotal_key: String,
  alienvault_key: String,
  enrichment_interval: { type: Number, default: 24 }, // hours
  alert_threshold: { type: Number, default: 80 },
  notify_email: String,
  updated_at: Date,
});
module.exports = mongoose.model('Settings', SettingsSchema, 'settings');