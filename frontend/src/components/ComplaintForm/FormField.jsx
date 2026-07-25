import React from "react";

/**
 * Read-only display field. The form is intentionally never editable by hand —
 * per the assignment, all data must flow in through the AI co-pilot.
 */
export default function FormField({ label, value, placeholder = "Awaiting AI extraction...", unit, highlighted }) {
  const isEmpty = value === null || value === undefined || value === "";
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      <div
        className={`w-full rounded-md border px-3 py-2 text-sm transition-colors duration-500 ${
          highlighted
            ? "border-brand-500 bg-brand-50 text-slate-800"
            : isEmpty
            ? "border-slate-200 bg-slate-50 text-slate-400 italic"
            : "border-slate-200 bg-white text-slate-800"
        }`}
      >
        {isEmpty ? placeholder : `${value}${unit ? ` ${unit}` : ""}`}
      </div>
    </div>
  );
}
