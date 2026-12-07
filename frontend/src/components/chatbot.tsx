import API_BASE_URL from "@/config";
import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

let isAwaiting=false
let last_id=null
let last_intent=null

const Chatbot: React.FC = () => {
  const {user}=useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([
    { sender: "bot", text: "Hello! How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const addMessage = (sender: string, text: string) => {
    setMessages((prev) => [...prev, { sender, text }]);
  };
  const sendMessage = async () => {
    if (!input.trim()) return;
     const userMessage = input;
    addMessage("user", input);

   setInput("");

  try {
    let send_data;
    if(isAwaiting){
      send_data={ message: userMessage ,user:user, awaiting_tracking:isAwaiting,last_intent:last_intent,last_tracking_id:last_id}
    }
    else{
      send_data={ message: userMessage ,user:user,last_intent:last_intent,last_tracking_id:last_id}
    }
    const response = await fetch((import.meta.env.VITE_CHATBOT_API_URL || "http://127.0.0.1:8000/chatbot"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(send_data),
    });

    const data = await response.json();
    isAwaiting=data.awaiting_tracking;
    last_id=data.last_tracking_id;
    last_intent=data.last_intent;
    addMessage("bot", data.reply);
    if (data.redirect){
      navigate(data.redirect)
    }
  } catch (error) {
    console.error("Error:", error);
    addMessage("bot", "⚠️ Sorry, I couldn’t connect to the server.");
  }
};
  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 z-50 w-16 h-16 flex items-center justify-center"
      >
        💬
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-20 right-4 w-80 h-96 bg-white border border-gray-300 rounded-lg shadow-xl flex flex-col z-50">
          {/* Header */}
          <div className="bg-blue-600 text-white p-3 rounded-t-lg flex justify-between items-center">
            <span className="font-semibold">Civic Assistant</span>
            <button onClick={() => setOpen(false)}>&times;</button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-2 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-lg max-w-xs ${
                  msg.sender === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-green-600 text-white"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-2 py-1 border rounded"
            />
            <button onClick={sendMessage} className="bg-blue-600 text-white px-3 py-1 rounded">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
