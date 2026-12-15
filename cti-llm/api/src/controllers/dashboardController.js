const AppLog = require('../models/MMTAlert');
const HoneypotLog = require('../models/HoneypotLog');
const DangerousIP = require('../models/DangerousIP');
const WeakCredential = require('../models/WeakCredential');

module.exports = {
  /**
   * Get dashboard statistics: total logs, honeypot logs, alert count, IOC count, weak credentials count
   */
  async getStats(req, res) {
    const [appLogs, honeypotLogs, iocCount, weakCreds] = await Promise.all([
      AppLog.countDocuments(),
      HoneypotLog.countDocuments(),
      DangerousIP.countDocuments(),
      WeakCredential.countDocuments(),
    ]);
    res.json({
      appLogs,
      honeypotLogs,
      alertCount: await getAlertCount(),
      iocCount,
      weakCreds,
    });
  },

  /**
   * Get log counts grouped by day (last 30 days)
   */
  async getLogsOverTime(req, res) {
    const result = await AppLog.aggregate([
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: { $toDate: "$timestamp" } // <-- Fix: convert number to Date
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(result);
  },

  /**
   * Get alert counts grouped by severity (for pie chart)
   */
  async getAlertsBySeverity(req, res) {
    const result = await AppLog.aggregate([
      { $group: { _id: "$severity", count: { $sum: 1 } } }
    ]);
    res.json(result);
  },

  /**
   * Get top 5 most dangerous IPs (sorted by score and last seen)
   */
  async getTopDangerousIPs(req, res) {
    const ips = await DangerousIP.find().sort({ score: -1, last_seen: -1 }).limit(5);
    res.json(ips);
  },

  /**
   * Get top 10 highlight events (logs with highest severity, most recent)
   */
  async getHighlightEvents(req, res) {
    const logs = await AppLog.find({ severity: { $in: ["Critical", "High"] } })
      .sort({ timestamp: -1 })
      .limit(10);
    res.json(logs);
  }
};

/**
 * Helper: Get alert count (logs with severity Critical or High)
 * If you have a separate Alert collection, replace this with Alert.countDocuments()
 */
async function getAlertCount() {
  return AppLog.countDocuments({ severity: { $in: ["Critical", "High"] } });
}