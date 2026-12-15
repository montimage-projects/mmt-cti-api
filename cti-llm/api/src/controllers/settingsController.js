const Settings = require('../models/Settings');
const User = require('../models/User');
const bcrypt = require('bcrypt');

/**
 * Get system settings.
 * If not found, create default settings.
 */
exports.getSettings = async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({ updated_at: new Date() });
  res.json(settings);
};

/**
 * Update system settings.
 * Updates the settings document with the provided fields.
 */
exports.updateSettings = async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = new Settings();
  Object.assign(settings, req.body, { updated_at: new Date() });
  await settings.save();
  res.json(settings);
};

/**
 * Get list of all users (excluding password field).
 */
exports.getUsers = async (req, res) => {
  const users = await User.find({}, "-password");
  res.json(users);
};

/**
 * Create a new user.
 * Requires username and password. Optionally accepts role and email.
 */
exports.createUser = async (req, res) => {
  const { username, password, role, email } = req.body;
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    (role && typeof role !== 'string') ||
    (email && typeof email !== 'string')
  ) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash, email, role });
  res.json({ ...user.toObject(), password: undefined });
};

/**
 * Change a user's password.
 * Requires userId, oldPassword, and newPassword.
 */
exports.changePassword = async (req, res) => {
  const { userId, oldPassword, newPassword } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!(await bcrypt.compare(oldPassword, user.password)))
    return res.status(400).json({ error: "Wrong old password" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ success: true });
};

/**
 * Delete a user by ID.
 */
exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};