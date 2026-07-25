import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Send } from "lucide-react";
import { sendChatMessage } from "../../store/thunks";

export default function ChatInput() {
  const dispatch = useDispatch();

  const complaintId = useSelector((state) => state.complaint.id);
  const sending = useSelector((state) => state.chat.sending);

  const [value, setValue] = useState("");

  const handleSend = () => {
    const trimmed = value.trim();

    // Don't require complaintId anymore.
    if (!trimmed || sending) return;

    dispatch(sendChatMessage(complaintId, trimmed));

    setValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2 py-1.5 focus-within:ring-1 focus-within:ring-brand-500">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything about this complaint..."
          className="flex-1 text-sm px-1.5 py-1 focus:outline-none bg-transparent"
        />

        <button
          onClick={handleSend}
          disabled={!value.trim() || sending}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-brand-600 text-white disabled:opacity-40 hover:bg-brand-700 transition-colors"
        >
          <Send size={15} />
        </button>
      </div>

      <p className="text-[11px] text-slate-400 text-center mt-2">
        AI responses may contain errors. Please verify information.
      </p>
    </div>
  );
}