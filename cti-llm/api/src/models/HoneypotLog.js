const mongoose = require('mongoose');
const HoneypotLogSchema = new mongoose.Schema({
  timestamp: Date,
  severity: String,
  service: String,
  src_ip: String,
  dst_port: Number,
  attack_type: String,
  malware_hash: String,
});
module.exports = mongoose.model('HoneypotLog', HoneypotLogSchema, 'HoneypotLogs');