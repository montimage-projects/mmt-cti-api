const ChatHistory = require('../models/ChatHistory');
const Quota = require('../models/Quota'); // Add this import
const { getChatModel, parseResponse } = require('../../llm/llm');  
const AppLog = require('../models/MMTAlert');
const DangerousIP = require('../models/DangerousIP');
const WeakCredential = require('../models/WeakCredential');
const enhanceResponse = require('../utils/enhanceResponse');

/**
 * Helper: Get or create chat history for a user
 * @param {string} userId
 * @returns {Promise<ChatHistory>}
 */
async function getHistory(userId) {
  console.log(`Getting chat history for user: ${userId}`);
  let history = await ChatHistory.findOne({ userId });
  console.log(`Found history: ${history ? 'Yes' : 'No'}, Message count: ${history?.messages?.length || 0}`);
  if (!history) history = await ChatHistory.create({ userId, messages: [] });
  return history;
}

/**
 * Helper: Build context string for LLM with relevance filtering
 * @param {Array} messages - Chat history messages
 * @param {string} currentQuery - Current user message
 * @returns {string}
 */
function buildContext(messages, currentQuery) {
  // Always include the most recent messages
  const recentMessages = messages.slice(-4);
  
  // For older messages, filter by relevance to current query
  const olderMessages = messages.slice(-15, -4);
  const relevantOlderMessages = olderMessages.filter(m => 
    isRelevantToCurrentQuery(m, currentQuery)
  );
  
  return [...relevantOlderMessages, ...recentMessages]
    .map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join('\n\n');
}

function summarizeMessage(content) {
  // Return first sentence or first 50 chars
  const firstSentence = content.split(/[.!?]/).filter(s => s.trim())[0];
  return firstSentence ? 
    firstSentence.trim() + "..." : 
    content.substring(0, 50) + "...";
}

/**
 * Tool query handler: If the query matches a known pattern, answer directly from DB
 * @param {string} query
 * @returns {Promise<{answer: string, data?: any} | null>}
 */
async function handleToolQuery(query) {
  // Extract time period from query
  let timeframe = extractTimeframe(query);
  let ipFilters = extractIPs(query);
  
  // SSH brute force attacks
  if (/brute[\s\-]?force|ssh|credential/i.test(query)) {
    // Build query object
    const queryObj = { 
      $or: [
        { "7": { $regex: /ssh|brute force/i } },
        { "6": "attack" }
      ]
    };
    
    // Add timestamp filter if timeframe specified
    if (timeframe) {
      queryObj.timestamp = { $gte: timeframe.getTime() };
    }
    
    // Add IP filters if present
    if (ipFilters.source) {
      queryObj["8.event_1.attributes"] = { 
        $elemMatch: { $eq: ["ip.src", ipFilters.source] } 
      };
    }
    
    if (ipFilters.destination) {
      queryObj["8.event_1.attributes"] = { 
        $elemMatch: { $eq: ["ip.dst", ipFilters.destination] } 
      };
    }
    
    // Execute query with filters
    const data = await AppLog.find(queryObj)
      .sort({ timestamp: -1 })
      .limit(ipFilters.source || ipFilters.destination ? 50 : 20);
    
    const transformedData = transformMMTLogs(data);
    
    // Build dynamic response based on filters
    let responseText = `Found ${data.length} SSH brute force attack attempts`;
    if (timeframe) {
      responseText += ` since ${timeframe.toLocaleDateString()}`;
    } else {
      responseText += ` in total`;
    }
    
    if (ipFilters.source) {
      responseText += ` from source IP ${ipFilters.source}`;
    }
    
    if (ipFilters.destination) {
      responseText += ` targeting ${ipFilters.destination}`;
    }
    
    return {
      answer: cleanupTable(responseText),  // Apply cleaning here too
      data: transformedData,
      table: {
        headers: ["Timestamp", "Source IP", "Target IP", "Description", "Severity"],
        rows: transformedData.map(item => [
          new Date(item.timestamp).toLocaleString(),
          item.source,
          item.destination,
          item.description,
          item.severity
        ])
      }
    };
  }
  
  // Similar pattern for ransomware detection
  if (/ransomware|malware|wannacry/i.test(query)) {
    const queryObj = {
      "7": { $regex: /ransomware|wannacry|malware/i }
    };
    
    if (timeframe) {
      queryObj.timestamp = { $gte: timeframe.getTime() };
    }
    
    // Add IP filters
    if (ipFilters.source || ipFilters.destination) {
      // Similar logic as above
    }
    
    const data = await AppLog.find(queryObj).sort({ timestamp: -1 }).limit(20);
    const transformedData = transformMMTLogs(data);
    
    let responseText = `Found ${data.length} ransomware detection alerts`;
    if (timeframe) {
      responseText += ` since ${timeframe.toLocaleDateString()}`;
    }
    
    return {
      answer: responseText,
      data: transformedData,
      table: {
        headers: ["Timestamp", "Type", "Description", "Source", "Target", "Severity"],
        rows: transformedData.map(item => [
          new Date(item.timestamp).toLocaleString(),
          "Ransomware",
          item.description,
          item.source,
          item.destination,
          item.severity
        ])
      }
    };
  }
  
  // Add handling for dangerous IP queries
  if (/dangerous\s+IP|top\s+IP|risky\s+IP|malicious\s+IP/i.test(query)) {
    // Query the DangerousIP collection directly instead of analyzing logs
    const dangerousIPs = await DangerousIP.find()
      .sort({ score: -1, last_seen: -1 })
      .limit(10);
    
    if (dangerousIPs.length === 0) {
      return {
        answer: "No dangerous IPs found in the database. Check if threat intelligence data is being collected.",
        data: [],
        table: null
      };
    }
    
    return {
      answer: `Top ${dangerousIPs.length} dangerous IPs identified in our threat intelligence:`,
      data: dangerousIPs,
      table: {
        headers: ["IP Address", "Threat Score", "Source", "Last Activity"],
        rows: dangerousIPs.map((ip, idx) => [
          ip.ip,
          ip.score || 'Unknown',
          ip.source || 'Multiple Sources',
          ip.last_seen ? new Date(ip.last_seen).toLocaleString() : 'N/A'
        ])
      }
    };
  }
  
  // Add handling for specific IP log queries
  if (/logs?\s+(?:for|related\s+to)\s+ip\s+(\d+\.\d+\.\d+\.\d+)/i.test(query)) {
    const ipMatch = query.match(/logs?\s+(?:for|related\s+to)\s+ip\s+(\d+\.\d+\.\d+\.\d+)/i);
    const ip = ipMatch[1];
    
    // Query your logs for this IP (as either source or destination)
    const appLogs = await AppLog.find({
      "$or": [
        { "8.event_1.attributes": { $elemMatch: { $eq: ["ip.src", ip] } } },
        { "8.event_1.attributes": { $elemMatch: { $eq: ["ip.dst", ip] } } }
      ]
    }).sort({ timestamp: -1 }).limit(20);
    
    const transformedData = transformMMTLogs(appLogs);
    
    if (transformedData.length === 0) {
      return {
        answer: `No logs found for IP ${ip} in the database.`,
        data: [],
        table: null
      };
    }
    
    return {
      answer: `Found ${transformedData.length} log entries related to IP ${ip}:`,
      data: transformedData,
      table: {
        headers: ["Timestamp", "Event Type", "Source IP", "Destination IP", "Severity"],
        rows: transformedData.map(item => [
          new Date(item.timestamp).toLocaleString(),
          item.type,
          item.source,
          item.destination,
          item.severity
        ])
      }
    };
  }
  
  return null;
}

/**
 * Extract timeframe from user query
 * @param {string} query - User's query text
 * @returns {Date|null} - Start date for the query or null for all time
 */
function extractTimeframe(query) {
  const now = new Date();
  
  // Check for specific timeframes in the query
  if (/all\s+time|entire\s+history|all\s+records/i.test(query)) {
    return null; // No time restriction
  }
  
  if (/last\s+hour|past\s+hour/i.test(query)) {
    return new Date(now.getTime() - 1 * 60 * 60 * 1000);
  }
  
  if (/last\s+(\d+)\s+hours/i.test(query)) {
    const hours = parseInt(query.match(/last\s+(\d+)\s+hours/i)[1]);
    return new Date(now.getTime() - hours * 60 * 60 * 1000);
  }
  
  if (/last\s+day|past\s+day|yesterday/i.test(query)) {
    return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  
  if (/last\s+week|past\s+week/i.test(query)) {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  
  if (/last\s+month|past\s+month/i.test(query)) {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  
  if (/last\s+(\d+)\s+days/i.test(query)) {
    const days = parseInt(query.match(/last\s+(\d+)\s+days/i)[1]);
    return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  }
  
  // Default to 24 hours if no specific timeframe mentioned
  return new Date(now.getTime() - 24 * 60 * 60 * 1000);
}

/**
 * Extract IP addresses from query
 * @param {string} query - User's query text
 * @returns {Object} - Source and destination IPs if present
 */
function extractIPs(query) {
  const result = {
    source: null,
    destination: null
  };
  
  // Look for source IP patterns
  const sourceMatches = query.match(/from\s+IP\s+(\d+\.\d+\.\d+\.\d+)|source\s+(\d+\.\d+\.\d+\.\d+)|attacker\s+(\d+\.\d+\.\d+\.\d+)/i);
  if (sourceMatches) {
    result.source = sourceMatches[1] || sourceMatches[2] || sourceMatches[3];
  }
  
  // Look for destination IP patterns
  const destMatches = query.match(/to\s+IP\s+(\d+\.\d+\.\d+\.\d+)|target\s+(\d+\.\d+\.\d+\.\d+)|destination\s+(\d+\.\d+\.\d+\.\d+)/i);
  if (destMatches) {
    result.destination = destMatches[1] || destMatches[2] || destMatches[3];
  }
  
  return result;
}

// Near the top of your file
const PROMPT_CONFIG = {
  relevantPromptParts: `
    - Focus on actionable security insights
    - For brute force attacks, list source IPs, target systems, and timestamps
    - For ransomware, include IOCs, affected systems, and containment steps
    - Present data in concise tables when appropriate
    - Use simple language for technical concepts`,
  
  requiredFields: {
    default: "timestamp, source_ip, target_ip, attack_type, severity",
    bruteForce: "timestamp, source_ip, target_ip, attempts, success",
    ransomware: "timestamp, malware_type, affected_systems, indicators"
  }
};

/**
 * Main chatbot API (POST /api/chatbot/ask)
 * Handles user question, updates chat history, and responds with LLM or tool answer.
 */
exports.ask = async (req, res) => {
  try {
    const { message, userId, provider = 'openai', model = 'gpt-3.5-turbo' } = req.body;
    
    // Log the incoming userId for debugging
    console.log("Request received with userId:", userId);
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        error: "userId is required" 
      });
    }
    
    // 1. Get or create chat history
    const history = await getHistory(userId);

    // 2. Save user's message to history
    history.messages.push({ role: "user", content: message });
    if (history.messages.length > 20) history.messages = history.messages.slice(-20);
    await history.save();

    // 3. If it's a tool query, answer directly
    const toolResult = await handleToolQuery(message);
    if (toolResult) {
      history.messages.push({
        role: "assistant", 
        content: toolResult.answer,
        data: toolResult.data,  
        table: toolResult.table  
      });
      await history.save();
      return res.json({ 
        answer: toolResult.answer, 
        data: toolResult.data, 
        table: toolResult.table, 
        history: history.messages 
      });
    }

    // 4. Check quota for cloud providers (skip for ollama)
    if (provider !== "ollama") {
      // Define daily limits per provider
      const DAILY_LIMITS = {
        openai: 25,     // 25 queries per day for OpenAI
        anthropic: 20,  // 20 queries per day for Anthropic
        default: 30     // Default limit for any other cloud provider
      };
      
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD format
      const quota = await Quota.findOne({ userId, provider, date: today });
      const limit = DAILY_LIMITS[provider] || DAILY_LIMITS.default;
      
      if (quota && quota.count >= limit) {
        const quotaMessage = `Daily quota for ${provider} exceeded (${limit} requests/day). Please try again tomorrow or use Ollama (unlimited).`;
        history.messages.push({ role: "assistant", content: quotaMessage });
        await history.save();
        return res.json({ answer: quotaMessage, history: history.messages, quotaExceeded: true });
      }
    }

    // 5. Otherwise, build context and send to LLM
    const attackContext = message.includes("brute force") ? "bruteForce" : 
                          message.includes("ransomware") ? "ransomware" : 
                          "default";

    const systemPrompt = `You are a SOC analyst. Be concise and direct.
    ${PROMPT_CONFIG.relevantPromptParts}

    Important: Keep tables simple with minimal columns.
    Prioritize these fields in responses: ${PROMPT_CONFIG.requiredFields[attackContext]}`;

    const context = buildContext(history.messages, message);

    try {
      // Get requested LLM provider and model
      const chatModel = getChatModel(provider, model);
      
      // Move the patterns retrieval here:
      const patterns = await getFromCacheOrCompute('attackPatterns', analyzeAttackPatterns);
      
      let enrichedPrompt = systemPrompt;

      // Add attack patterns context
      if (patterns.topAttackers.length > 0) {
        enrichedPrompt += "\n\nRecent attack patterns:\n";
        enrichedPrompt += `- Top attacking IPs: ${patterns.topAttackers.map(a => `${a.ip} (${a.count} events)`).join(', ')}\n`;
        enrichedPrompt += `- Common attack types: ${patterns.attackTypes.slice(0, 3).map(t => t.type).join(', ')}`;
      }

      const { content } = await chatModel.invoke([
        { role: "system", content: enrichedPrompt },
        { role: "user", content: context + `\nUser: ${message}` }
      ]);

      // Extract actions for structuring
      const parsedResponse = parseResponse(content);
      const hasActions = parsedResponse.actions && parsedResponse.actions.length > 0;

      // Clean up tables in the raw LLM response
      const cleanedContent = cleanupTable(content, hasActions);

      // Then apply other enhancements if needed
      const enhancedContent = enhanceResponse(cleanedContent);
      
      // 6. Update quota for cloud providers
      if (provider !== "ollama") {
        const today = new Date().toISOString().slice(0, 10);
        await Quota.updateOne(
          { userId, provider, date: today },
          { $inc: { count: 1 } },
          { upsert: true }
        );
      }

      // 7. Save assistant's response to history
      history.messages.push({ 
        role: "assistant", 
        content: enhancedContent,
        data: null,  
        table: null,  
        provider: provider,
        model: model,
        responseTime: req.body.responseTime || null
      });
      if (history.messages.length > 20) history.messages = history.messages.slice(-20);
      await history.save();

      // Just return the LLM response
      return res.json({
        answer: enhancedContent,  // Use the LLM response
        actions: parsedResponse.actions,  // Extracted action steps
        queries: parsedResponse.queries,  // Extracted SQL queries
        history: history.messages
      });
    } catch (error) {
      console.error("LLM error:", error);
      res.status(500).json({ error: `LLM error: ${error.message}` });
    }
  } catch (error) {
    console.error("Error in chatbot ask endpoint:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "An error occurred"
    });
  }
};

// Add this function to chatbotController.js
function transformMMTLogs(logs) {
  return logs.map(log => {
    // Extract relevant fields in a more accessible format
    const timestamp = new Date(Number(log[3])/1000).toISOString();
    const severity = log[4] >= 30 ? "critical" : log[4] >= 10 ? "high" : "medium";
    
    // Extract source and destination IPs from event data
    let srcIP = "unknown", dstIP = "unknown";
    if (log[8] && log[8].event_1 && log[8].event_1.attributes) {
      for (const [key, value] of log[8].event_1.attributes) {
        if (key === "ip.src") srcIP = value;
        if (key === "ip.dst") dstIP = value;
      }
    }
    
    return {
      id: log._id.$oid,
      timestamp,
      severity,
      type: log[6],
      description: log[7],
      source: srcIP,
      destination: dstIP,
      rawEvents: log[8]
    };
  });
}

// Add this to chatbotController.js
async function analyzeAttackPatterns() {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // Last week
  const logs = await AppLog.find({ timestamp: { $gte: since.getTime() } });
  
  // Group by attack types
  const attackTypes = {};
  logs.forEach(log => {
    const type = log[7]; // Description field
    if (!attackTypes[type]) attackTypes[type] = 0;
    attackTypes[type]++;
  });
  
  // Find recurring source IPs
  const sourceIPs = {};
  logs.forEach(log => {
    if (log[8] && log[8].event_1 && log[8].event_1.attributes) {
      for (const [key, value] of log[8].event_1.attributes) {
        if (key === "ip.src") {
          if (!sourceIPs[value]) sourceIPs[value] = 0;
          sourceIPs[value]++;
        }
      }
    }
  });
  
  // Get top attackers
  const topAttackers = Object.entries(sourceIPs)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([ip, count]) => ({ ip, count }));
  
  return {
    attackTypes: Object.entries(attackTypes).map(([type, count]) => ({ type, count })),
    topAttackers
  };
}

// Add to chatbotController.js
async function getAttackDetails(attackType) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  // Define regex patterns for different attack types
  const patterns = {
    "brute_force": /brute force|ssh attempt/i,
    "ransomware": /ransomware|wannacry/i,
    "flooding": /flooding|syn flood/i,
    "arp_poisoning": /arp poisoning|address conflict/i
  };
  
  const regex = patterns[attackType] || new RegExp(attackType, 'i');
  
  const logs = await AppLog.find({
    timestamp: { $gte: since.getTime() },
    "7": { $regex: regex }
  }).sort({ timestamp: -1 });
  
  return transformMMTLogs(logs);
}

// Add this function to your chatbotController.js

/**
 * Clear chat history for a user
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
exports.clearChatHistory = async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId || 'default-user';
    
    // Find and update the chat history document for this user
    // Set messages array to empty
    await ChatHistory.findOneAndUpdate(
      { userId: userId },
      { $set: { messages: [] } },
      { upsert: true }
    );
    
    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully"
    });
  } catch (error) {
    console.error("Error clearing chat history:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to clear chat history",
      error: error.message
    });
  }
};

// Update your cleanupTable function:

function cleanupTable(text, hasStructuredActions = false) {
  // First process Actionable Next Steps if requested
  let processedText = text;
  if (hasStructuredActions) {
    processedText = text.replace(/##?\s*Actionable Next Steps[^\n]*\n(?:[-*•].+\n)+/g, '');
    processedText = processedText.replace(/Actionable Next Steps:?[^\n]*\n(?:[-*•].+\n)+/g, '');
  }
  
  // Enhanced table cleanup
  const parts = processedText.split(/\n\n+/);
  
  return parts.map(part => {
    // If this looks like a table (has pipe characters)
    if (part.includes('|') && part.split('\n').filter(line => line.includes('|')).length > 1) {
      try {
        // Split into lines and normalize each line
        const lines = part.split('\n').map(line => line.trim()).filter(Boolean);
        
        if (lines.length >= 2) {
          // Check if there are multiple header-like rows (common LLM output issue)
          const headerIndex = lines.findIndex(line => 
            line.includes('Source IP') || line.includes('Target IP') || 
            line.includes('Timestamp') || line.includes('IP Address')
          );
          
          // Use the real header if found, otherwise use the first line
          let header = headerIndex >= 0 ? lines[headerIndex] : lines[0];
          
          // Normalize header - ensure proper pipe formatting
          header = header.replace(/\|\s+/g, '| ').replace(/\s+\|/g, ' |');
          if (!header.startsWith('|')) header = '| ' + header;
          if (!header.endsWith('|')) header = header + ' |';
          
          // Count columns based on header pipes
          const columnCount = (header.match(/\|/g) || []).length - 1;
          
          // Create a proper separator row
          const separator = '|' + Array(columnCount).fill(' --- |').join('');
          
          // Process content rows - normalize their format too
          const contentRows = lines.slice(1)
            .filter(line => line.includes('|') && !line.match(/^\|[\s-]*\|/))
            .map(line => {
              let normalized = line.replace(/\|\s+/g, '| ').replace(/\s+\|/g, ' |');
              if (!normalized.startsWith('|')) normalized = '| ' + normalized;
              if (!normalized.endsWith('|')) normalized = normalized + ' |';
              return normalized;
            });
          
          // Rebuild the table with proper markdown format
          return [header, separator, ...contentRows].join('\n');
        }
      } catch (e) {
        console.error("Table parsing error:", e);
      }
    }
    return part;
  }).join('\n\n');
}

// Add this to your controller
const cache = new Map();
const CACHE_TTL = 3600000; // 1 hour

async function getFromCacheOrCompute(key, computeFn) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log("Cache hit for:", key);
    return cached.value;
  }
  
  const computed = await computeFn();
  cache.set(key, { value: computed, timestamp: Date.now() });
  return computed;
}

// Use it for attack patterns
// const patterns = await getFromCacheOrCompute('attackPatterns', analyzeAttackPatterns);

// Add to chatbotController.js
exports.streamAsk = async (req, res) => {
  // Setup headers for streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const chatModel = getChatModel(provider, model, true); // true = enable streaming
    
    // Stream tokens as they're generated
    let fullResponse = '';
    await chatModel.invoke([...messages], {
      onToken: (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
        fullResponse += token;
      }
    });
    
    // Save message to history after streaming completes
    await saveToHistory(userId, fullResponse);
    
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error("Streaming error:", error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
}

/**
 * Check if a message is relevant to the current query
 * @param {Object} message - Past chat message
 * @param {string} currentQuery - Current user query
 * @returns {boolean}
 */
function isRelevantToCurrentQuery(message, currentQuery) {
  // Skip system messages
  if (message.role === "system") return false;
  
  // Simple keyword matching (you can make this more sophisticated)
  const keywords = extractKeywords(currentQuery);
  const messageContent = message.content.toLowerCase();
  
  // Count how many keywords from current query appear in the message
  const matchCount = keywords.filter(keyword => 
    messageContent.includes(keyword.toLowerCase())
  ).length;
  
  // Consider relevant if at least one keyword matches
  return matchCount > 0;
}

/**
 * Extract important keywords from a query, preserving cybersecurity terms
 * @param {string} query - User query text
 * @returns {string[]} - List of keywords
 */
function extractKeywords(query) {
  // Common words to filter out (but preserve security terms)
  const stopwords = [
    // Common English stopwords
    'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 
    'have', 'has', 'had', 'do', 'does', 'did', 'to', 'from', 'in', 'out', 
    'by', 'on', 'off', 'for', 'of', 'about', 'with', 'can', 'will', 'should',
    
    // Question words
    'what', 'when', 'where', 'how', 'why', 'who', 'which', 
    
    // Common verbs that aren't security-specific
    'show', 'tell', 'look', 'see', 'want', 'need', 'give', 'take',
    'make', 'let', 'get', 'put', 'think', 'know', 'come', 'go',
    
    // Time-related words
    'time', 'day', 'week', 'month', 'year', 'today', 'yesterday', 'tomorrow',
    
    // Conjunctions and prepositions
    'if', 'then', 'than', 'though', 'although', 'because', 'since',
    'while', 'during', 'after', 'before', 'under', 'over', 'between'
  ];
  
  // DO NOT include these cybersecurity terms in stopwords:
  // attack, threat, malware, ransomware, brute-force, credentials,
  // security, breach, compromise, vulnerability, exploit, detection,
  // prevention, incident, response, forensics, analysis, monitoring,
  // IP, traffic, packet, payload, signature, indicator, etc.
  
  return query.toLowerCase()
    .replace(/[^\w\s]/g, '') // Remove punctuation
    .split(' ')
    .filter(word => 
      word.length > 2 && // Skip very short words
      !stopwords.includes(word) // Skip stopwords
    );
}