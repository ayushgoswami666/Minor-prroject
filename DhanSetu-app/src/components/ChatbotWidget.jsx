import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { io } from "socket.io-client";
const socket = io("http://localhost:5000/mcp", {
  path: "/socket.io",
  transports: ["websocket", "polling"],
  reconnectionAttempts: 5,
  timeout: 20000,
});

const MCP_NAMESPACE = "/mcp"; // namespace used by server

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hey 👋! I'm your DhanSetu AI Assistant powered by Gemini 2.0 Flash. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const socketRef = useRef(null);
  const pendingRef = useRef({}); // track pending messages by id

  useEffect(() => {
    // connect to MCP namespace (relative URL, will go to same origin)
    const socket = io(MCP_NAMESPACE, {
      path: "/socket.io",
      transports: ["websocket"],
      autoConnect: true,
      // if you're using Vite proxy, socket will connect to same origin
    });

    socket.on("connect", () => {
      console.log("MCP socket connected", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.warn("MCP connect error:", err);
    });

    socket.on("mcp:reply", ({ id, reply, liveData }) => {
      // match pending message id
      if (id && pendingRef.current[id]) {
        // append reply into chat
        setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
        // clear pending
        delete pendingRef.current[id];
      } else {
        // fallback: just push bot message
        setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
      }
      setLoading(false);
    });

    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // helper to send either via socket or HTTP (socket preferred)
  const sendQueryViaMCP = async (text) => {
    const socket = socketRef.current;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    pendingRef.current[id] = true;

    if (socket && socket.connected) {
      socket.emit("mcp:query", { id, query: text });
      return true;
    }

    // fallback to HTTP /predict (if socket not connected)
    try {
      const resp = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      if (!resp.ok) {
        const text = await resp.text();
        console.error("HTTP backend error:", resp.status, text);
        setMessages((prev) => [...prev, { sender: "bot", text: `⚠️ Server error: ${resp.status}` }]);
      } else {
        const data = await resp.json();
        setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
      }
      return true;
    } catch (e) {
      console.error("HTTP fallback error:", e);
      setMessages((prev) => [...prev, { sender: "bot", text: "⚠️ Backend connection failed." }]);
      return false;
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setLoading(true);

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    // attempt to send via MCP socket (preferred)
    await sendQueryViaMCP(input);

    setInput("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-purple-600 text-white p-4 rounded-full shadow-lg hover:bg-purple-700 transition"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {isOpen && (
        <div className="bg-white w-80 h-96 rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-200 animate-fadeIn">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 flex justify-between items-center">
            <h3 className="font-semibold text-sm">💬 FI AI Assistant</h3>
            <button onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-lg max-w-[80%] ${
                  msg.sender === "bot"
                    ? "bg-purple-100 text-gray-800 self-start"
                    : "bg-indigo-600 text-white self-end ml-auto"
                }`}
              >
                {msg.text}
              </div>
            ))}

            {loading && <div className="text-sm text-gray-500 animate-pulse">Gemini is typing…</div>}
          </div>

          <div className="p-3 border-t flex">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask your question..."
              className="flex-1 border rounded-l-md p-2 text-sm outline-none"
            />
            <button onClick={handleSend} disabled={loading} className="bg-purple-600 text-white px-3 rounded-r-md hover:bg-purple-700 disabled:bg-gray-400">
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotWidget;
