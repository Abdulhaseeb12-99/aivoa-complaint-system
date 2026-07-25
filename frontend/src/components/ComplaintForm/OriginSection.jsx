import React from "react";
import { useSelector } from "react-redux";
import FormField from "./FormField";

export default function OriginSection() {
  const complaint = useSelector((state) => state.complaint);
  const highlighted = useSelector((state) => state.complaint.lastUpdatedFields);

  return (
    <div className="mb-5">
      <h3 className="text-xs font-bold tracking-wide text-slate-500 mb-3">
        1. ORIGIN &amp; CUSTOMER DETAILS
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Complaint Source"
          value={complaint.complaint_source}
          highlighted={highlighted.includes("complaint_source")}
        />
        <FormField
          label="Customer Name"
          value={complaint.customer_name}
          highlighted={highlighted.includes("customer_name")}
        />
      </div>
    </div>
  );
}
