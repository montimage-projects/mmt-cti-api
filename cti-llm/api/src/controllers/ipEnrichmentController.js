const EnrichedIP = require('../models/EnrichedIP');

/**
 * Lookup enrichment info for a single IP.
 * If not found, create a new record with status "pending" (can trigger enrichment worker).
 * Responds with the enrichment record.
 */
exports.lookupIP = async (req, res) => {
  const { ip } = req.query;
  if (!ip) return res.status(400).json({ error: "Missing IP address" });
  let record = await EnrichedIP.findOne({ ip });
  if (!record) {
    // Create a new enrichment record with status "pending"
    record = new EnrichedIP({ ip, status: "pending", last_checked: new Date() });
    await record.save();
    // Optionally, trigger enrichment worker here (async)
  }
  res.json(record);
};

/**
 * Get a paginated, filtered list of enriched IPs.
 * Supports search by IP, status, and date range.
 * Responds with { total, items }.
 */
exports.getEnrichedIPs = async (req, res) => {
  const { q, status, from, to, page = 1, pageSize = 20 } = req.query;
  const filter = {};
  if (q) filter.ip = { $regex: q, $options: 'i' };
  if (status) filter.status = status;
  if (from || to) {
    filter.last_checked = {};
    if (from) filter.last_checked.$gte = new Date(from);
    if (to) filter.last_checked.$lte = new Date(to);
  }
  const total = await EnrichedIP.countDocuments(filter);
  const items = await EnrichedIP.find(filter)
    .sort({ last_checked: -1 })
    .skip((page - 1) * pageSize)
    .limit(Number(pageSize));
  res.json({ total, items });
};

/**
 * Get enrichment detail for a specific IP (by path param).
 * Responds with the enrichment record.
 */
exports.getEnrichedIPDetail = async (req, res) => {
  const ip = req.params.ip;
  const record = await EnrichedIP.findOne({ ip });
  if (!record) return res.status(404).json({ error: "IP not found" });
  res.json(record);
};