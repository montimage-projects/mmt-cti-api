import React, { useRef, useState, useEffect } from "react";
import { Card, Input, Button, List, Typography, Tag, Table, Space, Select, Alert, Badge } from "antd";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import '../styles/markdown.css'; // Make sure this is imported

// Define available providers and their models
const PROVIDERS = {
  ollama: {
    label: "Local (Ollama)",
    models: [
      "gemma3",
      //  "llama3", 
      //  "mistral"
      ]
  },
  openai: {
    label: "OpenAI",
    models: [
      "gpt-3.5-turbo", 
      "gpt-4"
    ]
  },
  anthropic: {
    label: "Anthropic",
    models: [
      "claude-3-sonnet",
      "claude-3-haiku"
    ]
  },
  openrouter: {
    label: "OpenRouter (Free)",
    models: [
      "openai/gpt-oss-20b:free",
      "qwen/qwen3-coder:free",
      "google/gemini-2.0-flash-exp:free",
      "deepseek/deepseek-r1:free",
      "meta-llama/llama-3.1-405b-instruct:free"
    ]
  }
};

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

// Quick query suggestions for users
const QUICK_QUERIES = [
  "Any brute-force attempts in the last 24 hours?",
  "Top 10 dangerous IPs",
  "High severity events",
  "Logs related to IP 1.2.3.4"
];

function ChatbotPage() {
  const { userId, token } = useAuth();
  const [showLogin, setShowLogin] = useState(!token);
  const [selectedProvider, setSelectedProvider] = useState("ollama");
  const [selectedModel, setSelectedModel] = useState(PROVIDERS.ollama.models[0]);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hello! I am your assistant. How can I help you?" }
  ]);
  const [input, setInput] = useState("");
  const [loading] = useState(false);
  const [quotaInfo, setQuotaInfo] = useState({});
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [thinkingDots, setThinkingDots] = useState(".");
  const [responseTime, setResponseTime] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const startTime = useRef(null);
  const messagesEnd = useRef(null);

  useEffect(() => { setShowLogin(!token); }, [token]);
  
  // Update model when provider changes
  useEffect(() => {
    setSelectedModel(PROVIDERS[selectedProvider].models[0]);
  }, [selectedProvider]);

  // Fetch quota info when provider changes
  useEffect(() => {
    // Only fetch quota info for cloud providers
    if (selectedProvider !== "ollama" && token) {
      axios.get(
        `${API_URL}/quota/status?provider=${selectedProvider}`,
        { headers: { Authorization: `Bearer ${token}` } }
      ).then(res => {
        setQuotaInfo(res.data);
      }).catch(err => {
        console.error("Failed to fetch quota info:", err);
      });
    } else {
      setQuotaInfo({});
    }
  }, [selectedProvider, token]);

  // Fetch chat history when the page loads
  useEffect(() => {
    if (token && userId) {
      axios.get(
        `${API_URL}/chatbot/history?userId=${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      ).then(res => {
        console.log("History from API:", res.data.history);
        const history = res.data.history || [];
        setMessages([
          { from: "bot", text: "Hello! I am your assistant. How can I help you?" },
          ...history.filter(h => h.role !== "system").map(m => ({
            from: m.role === "user" ? "user" : "bot",
            text: m.content,
            data: m.data,
            table: m.table,  // This loads tables from history
            provider: m.provider, // Add these fields
            model: m.model
          }))
        ]);
      }).catch(err => {
        console.error("Failed to fetch chat history:", err);
      });
    }
  }, [token, userId]);

  // Add this useEffect to animate the thinking dots
  useEffect(() => {
    let interval;
    if (thinking) {
      interval = setInterval(() => {
        setThinkingDots(dots => dots.length >= 3 ? "." : dots + ".");
      }, 500);
    }
    return () => clearInterval(interval);
  }, [thinking]);

  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  // Send message to backend and update chat
  const sendMessage = async (msg) => {
    if (!msg) return;
    
    // Check for valid userId
    if (!userId) {
      setShowLogin(true);
      return; // Don't proceed without userId
    }
    
    // Store previous response time
    const previousResponseTime = responseTime; // Add this line
    
    try {
      // Add message to UI immediately
      const newMsg = { from: "user", text: msg };
      setMessages(prevMessages => [...prevMessages, newMsg]);
      setInput(""); // Clear input field
      setThinking(true); // Show thinking indicator
      startTime.current = Date.now(); // Start timing the response
      
      // Scroll to bottom
      messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
      
      // Send message to API with the userId
      console.log("Sending message to API:", msg);
      
      // Increase timeout specifically for Ollama provider
      const timeout = selectedProvider === "ollama" ? 250000 : 60000; // 4 minutes for Ollama

      const res = await axios.post(
        `${API_URL}/chatbot/ask`,
        {
          message: msg,
          userId: userId,
          provider: selectedProvider,
          model: selectedModel,
          ...(previousResponseTime && { previousResponseTime }) // Use the variable we defined
        },
        { 
          headers: { Authorization: `Bearer ${token}` },
          timeout: timeout
        }
      );
      console.log("Response received:", res.status, res.data);
      
      // Calculate response time
      const endTime = Date.now();
      const responseTimeSeconds = ((endTime - startTime.current) / 1000).toFixed(2);
      
      // Add response to messages
      if (res.data.response || res.data.answer) {
        const botResponse = { 
          from: "bot", 
          text: res.data.response || res.data.answer, // Check both properties
          responseTime: responseTimeSeconds,
          data: res.data.data,
          table: res.data.table,
          actions: res.data.actions,
          queries: res.data.queries,
          dashboardSuggestions: res.data.dashboardSuggestions,
          provider: selectedProvider, // Add these fields
          model: selectedModel
        };
        
        setMessages(prevMessages => [...prevMessages, botResponse]);
      }
      
      // Update quota info if response includes it
      if (res.data.quotaInfo) {
        setQuotaInfo(res.data.quotaInfo);
      }
      
      // Update quota exceeded flag if needed
      if (res.data.quotaExceeded !== undefined) {
        setQuotaExceeded(res.data.quotaExceeded);
      }
      
    } catch (error) {
      console.error("Error sending message:", error);
      console.error("Error details:", error.response?.data || error.message);
      // Add error message
      setMessages(prevMessages => [
        ...prevMessages, 
        { from: "bot", text: "Sorry, I encountered an error. Please try again." }
      ]);
    } finally {
      setThinking(false);
      // Use a more reliable way to scroll to bottom
      setTimeout(() => {
        if (messagesEnd.current) {
          messagesEnd.current.scrollIntoView({ behavior: "smooth" });
        }
      }, 2000); // Give a bit more time for state updates to complete
    }
  };

  // Scroll to bottom when new message arrives
  useEffect(() => {
    if (messagesEnd.current) messagesEnd.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Render attached data as a mini table if present
  const renderData = (data) => {
    if (!Array.isArray(data) || data.length === 0) return null;
    if (data[0].username && data[0].password) {
      // WeakCredential table
      return <Table columns={[
        { title: "Username", dataIndex: "username" },
        { title: "Password", dataIndex: "password" },
        { title: "IP", dataIndex: "ip" },
        { title: "Time", dataIndex: "timestamp" }
      ]} dataSource={data} rowKey="_id" size="small" pagination={false}/>;
    }
    if (data[0].ip && data[0].score) {
      // Dangerous IP table
      return <Table columns={[
        { title: "IP", dataIndex: "ip" },
        { title: "Score", dataIndex: "score", render: v => <Tag color={v>80?"red":v>50?"orange":"green"}>{v}</Tag> },
        { title: "Source", dataIndex: "source" },
        { title: "Last Seen", dataIndex: "last_seen" }
      ]} dataSource={data} rowKey="ip" size="small" pagination={false}/>;
    }
    if (data[0].severity && data[0].message) {
      // Log table
      return <Table columns={[
        { title: "Time", dataIndex: "timestamp" },
        { title: "Severity", dataIndex: "severity" },
        { title: "Message", dataIndex: "message" }
      ]} dataSource={data} rowKey="_id" size="small" pagination={false}/>;
    }
    return null;
  };

  const handleClearButtonClick = () => {
    setShowConfirmDialog(true);
  };

  const clearChatHistory = async () => {
    try {
      setIsLoading(true);
      
      // Make API call to clear history
      const response = await axios.post(
        `${API_URL}/chatbot/clear-history`,
        { userId: userId || 'default-user' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        // Reset messages to only include welcome message
        setMessages([
          { from: "bot", text: "Hello! I am your assistant. How can I help you?" }
        ]);
        // You can also add a toast notification if you have that set up
        console.log('Chat history cleared successfully');
      } else {
        console.error('Failed to clear chat history');
      }
    } catch (error) {
      console.error('Error clearing chat history:', error);
    } finally {
      setIsLoading(false);
      setShowConfirmDialog(false);
    }
  };

  const cancelClearHistory = () => {
    setShowConfirmDialog(false);
  };

  // Add this before rendering your messages:
  const cleanupTable = (text, hasStructuredActions) => {
    // First, remove the "Actionable Next Steps" section if we have structured actions
    let processedText = text;
    if (hasStructuredActions) {
      // Remove the entire section, including the header and content
      processedText = text.replace(/##?\s*Actionable Next Steps[^\n]*\n(?:[-*•].+\n)+/g, '');
      
      // Also match "Actionable Next Steps:" format
      processedText = processedText.replace(/Actionable Next Steps:?[^\n]*\n(?:[-*•].+\n)+/g, '');
    }
    
    // Now continue with the existing table cleanup logic
    const parts = processedText.split(/\n\n+/);
    
    return parts.map(part => {
      // If this part has pipe characters and looks like a table
      if (part.includes('|') && part.split('\n').filter(line => line.includes('|')).length > 2) {
        try {
          // Remove all the "Header X" markers and separator rows that are malformed
          const lines = part.split('\n');
          const validLines = lines.filter(line => 
            line.includes('|') && 
            !line.includes('Header 1') && 
            !line.includes('Header 2') &&
            !line.match(/^\|\s*---\s*\|\s*---\s*\|/)
          );
          
          if (validLines.length >= 1) {
            // Extract what appears to be the header row
            const headerRow = validLines[0];
            
            // Count columns by pipe separators
            const columnCount = headerRow.split('|').filter(Boolean).length;
            
            // Create proper separator row
            const separatorRow = '|' + Array(columnCount).fill(' --- |').join('');
            
            // Get content rows (skip duplicate headers)
            const contentRows = validLines.slice(1).filter(row => 
              row.trim() !== headerRow.trim() && 
              row.includes('|')
            );
            
            // Assemble corrected table
            return [headerRow, separatorRow, ...contentRows].join('\n');
          }
        } catch (e) {
          console.error("Table parsing error:", e);
        }
      }
      return part;
    }).join('\n\n');
  };

  return (
    <div className="p-6 h-[calc(100vh-100px)]">
      <div className="bg-white rounded-2xl shadow-apple-md h-full overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-secondary-light p-4">
            <div className="flex items-center">
              <h2 className="text-xl font-medium text-primary-dark">Chatbot Assistant</h2>
              
              {/* Add Clear History Button */}
              <button
                onClick={handleClearButtonClick}
                className="ml-4 px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Clear History
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Provider selector */}
              <Select 
                value={selectedProvider}
                onChange={setSelectedProvider}
                className="w-40" 
                bordered={false}
                dropdownStyle={{ borderRadius: '12px', padding: '8px' }}
              >
                {Object.entries(PROVIDERS).map(([key, {label}]) => (
                  <Select.Option key={key} value={key}>{label}</Select.Option>
                ))}
              </Select>
              
              {/* Model selector */}
              <Select 
                value={selectedModel}
                onChange={setSelectedModel}
                className="w-40"
                bordered={false}
                dropdownStyle={{ borderRadius: '12px', padding: '8px' }}
              >
                {PROVIDERS[selectedProvider].models.map(m => (
                  <Select.Option key={m} value={m}>{m}</Select.Option>
                ))}
              </Select>
            </div>
          </div>
          
          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-6 bg-[#fbfbfd]">
            <div className="max-w-3xl mx-auto">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`mb-6 flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div 
                    className={`rounded-2xl px-4 py-3 max-w-[80%] shadow-sm ${
                      msg.from === "user" 
                        ? "bg-primary text-white rounded-tr-none" 
                        : "bg-white border border-gray-200 rounded-tl-none"
                    }`}
                  >
                    <div className={`markdown-content text-sm ${msg.from === "user" ? "text-white" : "text-gray-800"}`}>
                      {msg.from === "user" ? (
                        <p>{msg.text}</p>
                      ) : (
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]} 
                          components={{
                            table: ({node, ...props}) => (
                              <table className="min-w-full border-collapse border border-gray-300 my-4" {...props} />
                            ),
                            thead: ({node, ...props}) => (
                              <thead className="bg-gray-100" {...props} />
                            ),
                            th: ({node, ...props}) => (
                              <th className="border border-gray-300 px-4 py-2 text-left font-medium" {...props} />
                            ),
                            td: ({node, ...props}) => (
                              <td className="border border-gray-300 px-4 py-2" {...props} />
                            ),
                            a: ({node, ...props}) => (
                              <a className="text-blue-500 hover:underline" {...props} />
                            ),
                            blockquote: ({node, ...props}) => (
                              <blockquote className="border-l-4 border-gray-200 pl-4 my-4 italic text-gray-700" {...props} />
                            )
                          }}
                        >
                          {msg.from === "bot" ? 
                            cleanupTable(msg.text, msg.actions && msg.actions.length > 0) : 
                            msg.text}
                        </ReactMarkdown>
                      )}
                      {msg.from === "bot" && msg.model && (
                        <span className="block mt-2 text-xs text-gray-400">
                          {msg.provider === "ollama" ? "Local" : msg.provider} | {msg.model}
                          {msg.responseTime && ` | ${msg.responseTime}s`}
                        </span>
                      )}
                    </div>
                    {msg.actions && msg.actions.length > 0 && (
                      <List
                        size="small"
                        header={<b>Actionable Next Steps</b>}
                        dataSource={msg.actions}
                        renderItem={item => <List.Item>{item}</List.Item>}
                        className="mb-2"
                      />
                    )}
                    {/* {msg.queries && msg.queries.length > 0 && (
                      <div className="mb-2">
                        <b>Example Queries:</b>
                        {msg.queries.map((q, i) => (
                          <Card key={i} size="small" className="mb-2">
                            <div><Tag color="blue">{q.label}</Tag></div>
                            <pre className="bg-gray-100 rounded p-2 text-xs">{q.code}</pre>
                          </Card>
                        ))}
                      </div>
                    )} */}
                    {msg.dashboardSuggestions && msg.dashboardSuggestions.length > 0 && (
                      <List
                        size="small"
                        header={<b>Dashboard Suggestions</b>}
                        dataSource={msg.dashboardSuggestions}
                        renderItem={item => <List.Item>{item}</List.Item>}
                        className="mb-2"
                      />
                    )}
                    {msg.data && Array.isArray(msg.data) && msg.data.length > 0 && (
                      <div className="mt-3 bg-white rounded-xl overflow-hidden">
                        {renderData(msg.data)}
                      </div>
                    )}
                    {msg.table && msg.table.columns && msg.table.data && msg.table.data.length > 0 && (
                      <Table
                        columns={msg.table.columns}
                        dataSource={msg.table.data}
                        pagination={false}
                        size="small"
                        rowKey="index"
                        className="rounded-xl shadow-md my-4"
                      />
                    )}
                    {/* Render markdown content if present */}
                    {msg.content && (
                      <div className="mt-4 text-sm text-gray-800">
                        <ReactMarkdown 
                          children={msg.content} 
                          remarkPlugins={[remarkGfm]} 
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Thinking indicator */}
              {thinking && (
                <div className="mb-6 flex justify-start">
                  <div className="rounded-2xl px-4 py-3 max-w-[80%] shadow-sm bg-white border border-gray-200 rounded-tl-none">
                    <div className="flex items-center">
                      <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse mr-2"></div>
                      <p className="text-sm text-gray-500">Thinking{thinkingDots}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEnd} />
            </div>
          </div>
          
          {/* Input area */}
          <div className="border-t border-secondary-light p-4">
            <div className="max-w-3xl mx-auto">
              {/* Quota info */}
              {selectedProvider !== "ollama" && (
                <div className="mb-4">
                  {quotaExceeded ? (
                    <Alert
                      type="error"
                      message="Daily quota exceeded for this provider. Please try another provider or wait until tomorrow."
                      showIcon
                      className="rounded-xl border-0 shadow-sm"
                    />
                  ) : (
                    <Alert
                      type="info"
                      message={
                        <>
                          <Badge status="processing" /> 
                          {quotaInfo.used ? `${quotaInfo.used}/${quotaInfo.limit} requests used today for ${PROVIDERS[selectedProvider].label}` : 
                           `Limited usage for research purposes. Ollama has unlimited usage.`}
                        </>
                      }
                      className="rounded-xl border-0 shadow-sm bg-blue-50"
                    />
                  )}
                </div>
              )}
              
              {/* Quick queries */}
              <div className="flex flex-wrap gap-2 mb-4">
                {QUICK_QUERIES.map(q => (
                  <Button 
                    key={q} 
                    size="small" 
                    onClick={() => sendMessage(q)}
                    className="rounded-full border-0 bg-secondary-light text-secondary-dark hover:bg-secondary hover:text-white"
                  >
                    {q}
                  </Button>
                ))}
              </div>
              
              {/* Input */}
              <Input.Search
                value={input}
                onChange={e => setInput(e.target.value)}
                onSearch={sendMessage}
                enterButton={
                  <Button type="primary" loading={loading}>
                    <span className="text-lg">→</span>
                  </Button>
                }
                loading={loading}
                placeholder="Type your question..."
                size="large"
                className="rounded-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation dialog for clearing history */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Clear chat history?</h3>
            <p className="text-sm text-gray-500 mb-4">
              This will permanently delete all your conversation history. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={cancelClearHistory}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm"
              >
                Cancel
              </button>
              <button
                onClick={clearChatHistory}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm"
                disabled={isLoading}
              >
                {isLoading ? 'Clearing...' : 'Clear History'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatbotPage;