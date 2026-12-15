
// === File: frontend/components/Chatbot.jsx ===
import { useState } from 'react';
import axios from 'axios';

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setInput("");

    try {
      const res = await axios.post("http://localhost:5000/api/chatbot/ask", { message: input });
      const botMessage = { role: "assistant", content: res.data.reply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Error: Failed to get response" }]);
    }
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <div className="border rounded p-2 h-80 overflow-y-scroll bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`my-2 ${msg.role === "user" ? "text-right" : "text-left"}`}>
            <span className="inline-block px-3 py-2 rounded bg-white shadow">
              {msg.content}
            </span>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-2">
        <input
          className="border p-2 flex-1 rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
        />
        <button onClick={sendMessage} className="bg-blue-600 text-white px-4 rounded">
          Send
        </button>
      </div>
    </div>
  );
}
