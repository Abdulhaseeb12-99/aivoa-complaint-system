import React from "react";
import { useSelector } from "react-redux";
import { Sparkles } from "lucide-react";
import FormField from "./FormField";

const severityColors = {
  Minor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Major: "bg-amber-50 text-amber-700 border-amber-200",
  Critical: "bg-red-50 text-red-700 border-red-200",
};

const priorityColors = {
  Low: "bg-slate-50 text-slate-600 border-slate-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-red-50 text-red-700 border-red-200",
};

export default function AssessmentSection() {
  const complaint = useSelector((state) => state.complaint);
  const highlighted = useSelector((state) => state.complaint.lastUpdatedFields);

  return (
    <div className="mb-2">
      <h3 className="text-xs font-bold tracking-wide text-slate-500 mb-3">
        4. INITIAL ASSESSMENT &amp; PRIORITY
      </h3>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <FormField
          label="Initial Severity"
          value={complaint.initial_severity}
          highlighted={highlighted.includes("initial_severity")}
        />
        <FormField
          label="Priority"
          value={complaint.priority}
          highlighted={highlighted.includes("priority")}
        />
      </div>

      {(complaint.suggested_next_action || complaint.risk_reasoning) && (
        <div
          className={`rounded-md border px-3 py-3 text-sm transition-colors duration-500 ${
            highlighted.includes("suggested_next_action") || highlighted.includes("risk_reasoning")
              ? "border-brand-300 bg-brand-50"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-1.5 mb-1.5 text-brand-700">
            <Sparkles size={14} />
            <span className="text-xs font-semibold">AI Co-pilot Recommendation</span>
          </div>
          {complaint.suggested_next_action && (
            <p className="text-slate-800 text-sm mb-1">
              <span className="font-medium">Next action:</span> {complaint.suggested_next_action}
            </p>
          )}
          {complaint.risk_reasoning && (
            <p className="text-slate-500 text-xs">{complaint.risk_reasoning}</p>
          )}
        </div>
      )}

      {complaint.initial_severity && (
        <div className="flex gap-2 mt-3">
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded border ${
              severityColors[complaint.initial_severity] || "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            Severity: {complaint.initial_severity}
          </span>
          {complaint.priority && (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded border ${
                priorityColors[complaint.priority] || "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              Priority: {complaint.priority}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
