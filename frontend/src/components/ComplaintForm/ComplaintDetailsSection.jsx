import React from "react";
import { useSelector } from "react-redux";
import FormField from "./FormField";

export default function ComplaintDetailsSection() {
  const complaint = useSelector((state) => state.complaint);
  const highlighted = useSelector((state) => state.complaint.lastUpdatedFields);
  const isEmpty = !complaint.complaint_description;

  return (
    <div className="mb-5">
      <h3 className="text-xs font-bold tracking-wide text-slate-500 mb-3">
        3. COMPLAINT DETAILS
      </h3>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <FormField
          label="Complaint Type"
          value={complaint.complaint_type}
          highlighted={highlighted.includes("complaint_type")}
        />
        <FormField
          label="Complaint Date"
          value={complaint.complaint_date}
          highlighted={highlighted.includes("complaint_date")}
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Detailed Complaint Description
        </label>
        <div
          className={`w-full min-h-[72px] rounded-md border px-3 py-2 text-sm transition-colors duration-500 ${
            highlighted.includes("complaint_description")
              ? "border-brand-500 bg-brand-50 text-slate-800"
              : isEmpty
              ? "border-slate-200 bg-slate-50 text-slate-400 italic"
              : "border-slate-200 bg-white text-slate-800"
          }`}
        >
          {isEmpty ? "Awaiting AI extraction..." : complaint.complaint_description}
        </div>
      </div>
    </div>
  );
}
