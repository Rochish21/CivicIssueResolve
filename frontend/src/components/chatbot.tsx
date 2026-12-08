import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "@/config";

type ChatMessage = { sender: "user" | "bot"; text: string };

const Chatbot: React.FC = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: "bot", text: "Hello! I'm your Civic Assistant. Ask me about reporting issues, department assignment, or tracking a complaint." }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [awaitingTracking, setAwaitingTracking] = useState(false);
  const navigate = useNavigate();

  const addMessage = (sender: ChatMessage["sender"], text: string) => {
    setMessages((previous) => [...previous, { sender, text }]);
  };

  const sendMessage = async () => {
    const userMessage = input.trim();
    if (!userMessage || sending) return;

    addMessage("user", userMessage);
    setInput("");
    setSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chatbot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          user_id: user?.id ?? null,
          awaiting_tracking: awaitingTracking
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The assistant could not process your message.");
      }

      addMessage("bot", data.reply || "Sorry, I couldn't understand that. Please try asking in another way.");
      setAwaitingTracking(Boolean(data.awaiting_tracking));
      if (data.redirect) navigate(data.redirect);
    } catch (error) {
      console.error("Chatbot request failed:", error);
      addMessage("bot", "Sorry, I couldn't connect to the Civic Assistant. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open Civic Assistant"
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 z-50 w-16 h-16 flex items-center justify-center"
      >
        💬
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 w-80 h-96 bg-white border border-gray-300 rounded-lg shadow-xl flex flex-col z-50">
          <div className="bg-blue-600 text-white p-3 rounded-t-lg flex justify-between items-center">
            <span className="font-semibold">Civic Assistant</span>
            <button onClick={() => setOpen(false)} aria-label="Close Civic Assistant">&times;</button>
          </div>

          <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-lg max-w-xs whitespace-pre-wrap ${
                  msg.sender === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-green-600 text-white"
                }`}
              >
                {msg.text}
              </div>
            ))}
            {sending && <div className="text-xs text-gray-500">Civic Assistant is typing…</div>}
            <div />
          </div>

          <div className="p-3 border-t flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 min-w-0 px-2 py-1 border rounded"
              disabled={sending}
            />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="bg-blue-600 text-white px-3 py-1 rounded disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
