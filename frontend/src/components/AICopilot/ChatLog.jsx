import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { Bot, User } from "lucide-react";

export default function ChatLog() {
  const messages = useSelector((state) => state.chat.messages);
  const sending = useSelector((state) => state.chat.sending);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  if (messages.length === 0 && !sending) {
    return (
      <div className="flex-1 overflow-y-auto scrollbar-thin mb-3">
        <div className="flex gap-2 items-start bg-slate-50 border border-slate-100 rounded-lg p-3">
          <Bot size={16} className="text-brand-600 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-600">
            Upload a complaint document or paste text above. I will automatically extract the
            details and populate the form for you. You can also just tell me about a complaint
            directly, e.g. "Apollo Pharmacy reported discolored capsules in Amoxicillin 500mg."
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin mb-3 space-y-3 pr-1">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-2 items-start ${msg.role === "user" ? "flex-row-reverse" : ""}`}
        >
          <div
            className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
              msg.role === "user" ? "bg-brand-600" : "bg-slate-200"
            }`}
          >
            {msg.role === "user" ? (
              <User size={13} className="text-white" />
            ) : (
              <Bot size={13} className="text-slate-600" />
            )}
          </div>
          <div
            className={`text-sm rounded-lg px-3 py-2 max-w-[85%] ${
              msg.role === "user"
                ? "bg-brand-600 text-white"
                : "bg-slate-50 border border-slate-100 text-slate-700"
            }`}
          >
            {msg.content}
          </div>
        </div>
      ))}

      {sending && (
        <div className="flex gap-2 items-start">
          <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center bg-slate-200">
            <Bot size={13} className="text-slate-600" />
          </div>
          <div className="text-sm rounded-lg px-3 py-2 bg-slate-50 border border-slate-100 text-slate-400 italic">
            Thinking...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
