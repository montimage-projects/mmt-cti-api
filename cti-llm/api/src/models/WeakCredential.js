const mongoose = require('mongoose');
const WeakCredentialSchema = new mongoose.Schema({
  username: String,
  password: String,
  source: String,
  timestamp: Date,
  ip: String,             
});
module.exports = mongoose.model('WeakCredential', WeakCredentialSchema, 'weakcredentials');