const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true }, // hashed
  role: { type: String, enum: ["admin", "analyst"], default: "analyst" },
  email: String,
});
module.exports = mongoose.model('User', UserSchema, 'users');