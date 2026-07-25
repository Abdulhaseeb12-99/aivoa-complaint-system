import React from "react";
import { useSelector } from "react-redux";
import ComplaintForm from "./components/ComplaintForm/ComplaintForm";
import AICopilotPanel from "./components/AICopilot/AICopilotPanel";

export default function App() {
  const error = useSelector((state) => state.complaint.error);

  return (
    <div className="min-h-screen py-8 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-xl font-bold text-slate-800">
            AIVOA Complaints Module
          </h1>

          <p className="text-sm text-slate-500">
            AI-powered customer complaint intake for pharmaceutical manufacturing
            QMS
          </p>
        </header>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            {error}. Make sure the backend is running at the configured API URL
            and try refreshing.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-160px)] min-h-[600px]">
          <ComplaintForm />
          <AICopilotPanel />
        </div>
      </div>
    </div>
  );
}