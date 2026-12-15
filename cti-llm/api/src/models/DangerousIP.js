const mongoose = require('mongoose');
const DangerousIPSchema = new mongoose.Schema({
  ip: String,
  score: Number,
  source: String,
  first_seen: Date,
  last_seen: Date,
  count: Number,
  enrich_status: String, // e.g. "done", "pending"
  geoip: Object,         // GeoIP info 
  abuseipdb: Object,     // AbuseIPDB info
  shodan: Object,
  virus_total: Object,
});
module.exports = mongoose.model('DangerousIP', DangerousIPSchema, 'dangerousips');