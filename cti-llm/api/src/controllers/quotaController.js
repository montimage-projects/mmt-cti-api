const Quota = require('../models/Quota');

/**
 * Get quota status for a user and provider
 * GET /api/quota/status
 */
exports.getStatus = async (req, res) => {
  const { userId } = req.user;
  const { provider } = req.query;
  
  if (!provider) {
    return res.status(400).json({ error: "Provider parameter required" });
  }
  
  // Define limits per provider
  const DAILY_LIMITS = {
    openai: 0,
    anthropic: 0,
    openrouter: 100,  // Higher limit for OpenRouter since it's free
    default: 30
  };
  
  const limit = DAILY_LIMITS[provider] || DAILY_LIMITS.default;
  const today = new Date().toISOString().slice(0, 10);
  
  try {
    const quota = await Quota.findOne({ userId, provider, date: today });
    const used = quota ? quota.count : 0;
    
    // For OpenRouter, add a note about free usage
    const note = provider === 'openrouter' ? 
      'OpenRouter provides free API access with monthly credits' : null;
    
    res.json({
      provider,
      limit,
      used,
      remaining: Math.max(0, limit - used),
      exceeded: used >= limit,
      note
    });
  } catch (error) {
    console.error("Quota check error:", error);
    res.status(500).json({ error: "Failed to check quota status" });
  }
};