const mongoose = require('mongoose');

const QuotaSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true 
  },
  provider: { 
    type: String, 
    required: true 
  },
  date: { 
    type: String, 
    required: true 
  },
  count: { 
    type: Number, 
    default: 0 
  }
}, { timestamps: true });

// Compound index for efficient lookup
QuotaSchema.index({ userId: 1, provider: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Quota', QuotaSchema);