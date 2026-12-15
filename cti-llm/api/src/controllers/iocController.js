const DangerousIP = require('../models/DangerousIP');
const WeakCredential = require('../models/WeakCredential');
const MMTAlert = require('../models/MMTAlert');
const HoneypotLog = require('../models/HoneypotLog');

/**
 * Get a paginated, filtered list of dangerous IPs.
 */
exports.getDangerousIPs = async (req, res) => {
  const { q, source, status, minScore, from, to, page = 1, pageSize = 20 } = req.query;
  const filter = {};
  if (q) filter.ip = { $regex: q, $options: 'i' };
  if (source) filter.source = source;
  if (status) filter.enrich_status = status;
  if (minScore) filter.score = { $gte: Number(minScore) };
  if (from || to) {
    filter.last_seen = {};
    if (from) filter.last_seen.$gte = new Date(from);
    if (to) filter.last_seen.$lte = new Date(to);
  }
  const total = await DangerousIP.countDocuments(filter);
  const items = await DangerousIP.find(filter)
    .sort({ score: -1, last_seen: -1 })
    .skip((page - 1) * pageSize)
    .limit(Number(pageSize));
  res.json({ total, items });
};

/**
 * Get detail of a specific dangerous IP, including related logs.
 */
exports.getDangerousIPDetail = async (req, res) => {
  const ip = req.params.ip;
  const ioc = await DangerousIP.findOne({ ip });
  // Related logs: MMTAlert does not have source_ip, so this will not match
  // You may want to extract IPs from events if needed
  const logs = []; // await MMTAlert.find({ /* logic to match IP in events */ }).sort({ timestamp: -1 }).limit(20);
  const hpotLogs = await HoneypotLog.find({ src_ip: ip }).sort({ timestamp: -1 }).limit(20);
  res.json({ ...ioc.toObject(), relatedLogs: logs.concat(hpotLogs) });
};

/**
 * Get a paginated, filtered list of weak credentials.
 */
exports.getWeakCredentials = async (req, res) => {
  const { q, source, from, to, page = 1, pageSize = 20 } = req.query;
  const filter = {};
  if (q) filter.username = { $regex: q, $options: 'i' };
  if (source) filter.source = source;
  if (from || to) {
    filter.timestamp = {};
    if (from) filter.timestamp.$gte = new Date(from);
    if (to) filter.timestamp.$lte = new Date(to);
  }
  const total = await WeakCredential.countDocuments(filter);
  const items = await WeakCredential.find(filter)
    .sort({ timestamp: -1 })
    .skip((page - 1) * pageSize)
    .limit(Number(pageSize));
  res.json({ total, items });
};

/**
 * Get detail of a specific weak credential, including related logs.
 */
exports.getWeakCredentialDetail = async (req, res) => {
  const { id } = req.params;
  const cred = await WeakCredential.findById(id);
  // Related logs: MMTAlert does not have source_ip, so this will not match
  let logs = [];
  // if (cred.ip) logs = await MMTAlert.find({ /* logic to match IP in events */ }).sort({ timestamp: -1 }).limit(20);
  res.json({ ...cred.toObject(), relatedLogs: logs });
};