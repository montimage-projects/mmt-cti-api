const mongoose = require('mongoose');
const EnrichedIPSchema = new mongoose.Schema({
  ip: String,
  geoip: Object,
  abuseipdb: Object,
  shodan: Object,
  virus_total: Object,
  alienvault: Object,
  last_checked: Date,
  status: String, // "success", "error", "pending"
});
module.exports = mongoose.model('EnrichedIP', EnrichedIPSchema, 'enrichedips');