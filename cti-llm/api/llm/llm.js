const { ChatOllama } = require("@langchain/community/chat_models/ollama");
const { ChatOpenAI } = require("@langchain/openai");
// const { Anthropic } = require("@langchain/anthropic");

// Import message types for proper formatting
const { HumanMessage, SystemMessage } = require("@langchain/core/messages");

function getChatModel(provider = "ollama", model = "gemma3") {
  console.log(`Getting ${provider} model: ${model}`);
  
  switch (provider) {
    case "ollama":
      if (!process.env.OLLAMA_API_URL) {
        throw new Error("OLLAMA_API_URL environment variable not set");
      }
      return new ChatOllama({ 
        baseUrl: process.env.OLLAMA_API_URL, 
        model,
        temperature: 0.7, // Lower temperature for more deterministic outputs
        numCtx: 8192,     // Increase context window if model supports it
        numPredict: 8192  // Limit response length
      });
    
    case "openai":
      if (!process.env.OPENAI_API_KEY) {
        throw new Error("OPENAI_API_KEY environment variable not set");
      }
      return new ChatOpenAI({ 
        modelName: model,
        openAIApiKey: process.env.OPENAI_API_KEY
      });
    
    // case "anthropic":
    //   if (!process.env.ANTHROPIC_API_KEY) {
    //     throw new Error("ANTHROPIC_API_KEY environment variable not set");
    //   }
    //   return new Anthropic({ 
    //     apiKey: process.env.ANTHROPIC_API_KEY, 
    //     modelName: model 
    //   });
    
    case "openrouter":
      if (!process.env.OPENROUTER_API_KEY) {
        throw new Error("OPENROUTER_API_KEY environment variable not set");
      }
      
      // Updated OpenRouter implementation following official example
      const chat = new ChatOpenAI(
        {
          model: model,
          temperature: 0.8,
          apiKey: process.env.OPENROUTER_API_KEY,
        },
        {
          baseURL: 'https://openrouter.ai/api/v1',
          defaultHeaders: {
            'HTTP-Referer': process.env.APP_URL || "http://localhost:3000",
            'X-Title': process.env.SITE_NAME || "CTI-LLM Platform",
          },
        }
      );
      
      // Override the invoke method to handle the format needed by your controller
      const originalInvoke = chat.invoke.bind(chat);
      chat.invoke = async (messages) => {
        // Convert simple message objects to LangChain message objects
        const langchainMessages = messages.map(m => {
          if (m.role === "system") {
            return new SystemMessage(m.content);
          } else if (m.role === "user") {
            return new HumanMessage(m.content);
          }
          // Add other message types if needed
          return m; // Fallback
        });
        
        // Call the original method with converted messages
        const response = await originalInvoke(langchainMessages);
        return { content: response.content };
      };
      
      return chat;
    
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

function parseResponse(content) {
  const parsed = {
    answer: content,
    actions: [],
    queries: []
  };
  
  // Extract actions
  const actionMatch = content.match(/(?:recommended actions?|next steps?):?\s*((?:[\s\S](?!##|query:))*)/i);
  if (actionMatch && actionMatch[1]) {
    parsed.actions = actionMatch[1].split(/\n\s*[-•*]\s*/)
      .map(a => a.trim())
      .filter(a => a.length > 0);
  }
  
  // Extract queries
  const queryMatches = [...content.matchAll(/```(?:sql|elk|splunk)\s*([\s\S]*?)```/gi)];
  if (queryMatches.length > 0) {
    parsed.queries = queryMatches.map((m, i) => ({
      label: `Query ${i+1}`,
      code: m[1].trim()
    }));
  }
  
  return parsed;
}

module.exports = { getChatModel, parseResponse };