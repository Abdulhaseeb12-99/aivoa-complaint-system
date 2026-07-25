import React from "react";
import { Sparkles } from "lucide-react";
import DocumentDropzone from "./DocumentDropzone";
import ExtractionProgressBar from "./ExtractionProgressBar";
import ChatLog from "./ChatLog";
import ChatInput from "./ChatInput";

export default function AICopilotPanel() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-brand-600" />
          <h2 className="text-base font-bold text-slate-800">AI Complaint Intake Assistant</h2>
        </div>
        <span className="text-[10px] font-bold tracking-wide text-brand-600 bg-brand-50 border border-brand-100 px-2 py-0.5 rounded">
          BETA
        </span>
      </div>

      <DocumentDropzone />
      <ExtractionProgressBar />

      <p className="text-xs font-semibold text-slate-500 mb-2">AI ASSISTANT</p>
      <ChatLog />
      <ChatInput />
    </div>
  );
}
