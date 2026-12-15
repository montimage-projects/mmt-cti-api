const MMTAlert = require('../models/MMTAlert');
const HoneypotLog = require('../models/HoneypotLog');

/**
 * Get a paginated, filtered list of MMT logs.
 */
exports.getAppLogs = async (req, res) => {
  const { q, severity, sensor, from, to, page = 1, pageSize = 20 } = req.query;
  const filter = {};
  if (q) filter.$or = [
    { description: { $regex: q, $options: 'i' } },
    { classification: { $regex: q, $options: 'i' } }
  ];
  if (severity) filter.severity = severity;
  if (sensor) filter.interface = sensor;
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = Number(from);
    if (to) filter.timestamp.$lte = Number(to);
  }
  const total = await MMTAlert.countDocuments(filter);
  const items = await MMTAlert.find(filter)
    .sort({ timestamp: -1 })
    .skip((page - 1) * pageSize)
    .limit(Number(pageSize));
  res.json({ total, items });
};

/**
 * Get detail of a single MMT log by ID.
 */
exports.getAppLogDetail = async (req, res) => {
  const log = await MMTAlert.findById(req.params.id);
  res.json(log);
};

/**
 * Get a paginated, filtered list of honeypot logs.
 */
exports.getHoneypotLogs = async (req, res) => {
  const { q, severity, service, from, to, page = 1, pageSize = 20 } = req.query;
  const filter = {};
  if (q) filter.$or = [
    { attack_type: { $regex: q, $options: 'i' } },
    { malware_hash: { $regex: q, $options: 'i' } }
  ];
  if (severity) filter.severity = severity;
  if (service) filter.service = service;
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = new Date(from);
    if (to) filter.timestamp.$lte = new Date(to);
  }
  const total = await HoneypotLog.countDocuments(filter);
  const items = await HoneypotLog.find(filter)
    .sort({ timestamp: -1 })
    .skip((page - 1) * pageSize)
    .limit(Number(pageSize));
  res.json({ total, items });
};

/**
 * Get detail of a single honeypot log by ID.
 */
exports.getHoneypotLogDetail = async (req, res) => {
  const log = await HoneypotLog.findById(req.params.id);
  res.json(log);
};

/**
 * Get a combined list of the latest 100 MMT logs and 100 honeypot logs.
 */
exports.getLogs = async (req, res) => {
  const mmtLogs = await MMTAlert.find().sort({ timestamp: -1 }).limit(100);
  const honeypotLogs = await HoneypotLog.find().sort({ timestamp: -1 }).limit(100);
  res.json([...mmtLogs, ...honeypotLogs]);
};