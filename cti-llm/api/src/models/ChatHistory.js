const mongoose = require('mongoose');

// MongoDB schema for storing chat history per user
const ChatHistorySchema = new mongoose.Schema({
  userId: String,
  messages: [
    {
      role: { type: String, enum: ["user", "assistant"], required: true },
      content: String,
      data: mongoose.Schema.Types.Mixed,
      table: mongoose.Schema.Types.Mixed,
      provider: String, 
      model: String,
      responseTime: Number,
      timestamp: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model('ChatHistory', ChatHistorySchema, 'chathistories');