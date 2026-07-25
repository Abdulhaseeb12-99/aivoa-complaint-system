import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getComplaint } from "../api/complaints";

export default function ComplaintDetails() {
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);

  useEffect(() => {
    loadComplaint();
  }, []);

  async function loadComplaint() {
    try {
      const data = await getComplaint(id);
      setComplaint(data);
    } catch (err) {
      console.error(err);
    }
  }

  if (!complaint) {
    return <h2 className="text-center mt-10">Loading...</h2>;
  }

  return (
    <div className="max-w-5xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-6">
        Complaint Details
      </h1>

      <div className="grid grid-cols-2 gap-6">

        <Info title="Complaint ID" value={complaint.id} />

        <Info title="Status" value={complaint.status} />

        <Info title="Complaint Source" value={complaint.complaint_source} />

        <Info title="Customer Name" value={complaint.customer_name} />

        <Info title="Product Name" value={complaint.product_name} />

        <Info title="Strength" value={complaint.product_strength_grade} />

        <Info title="Batch Number" value={complaint.batch_lot_number} />

        <Info title="Manufacturing Date" value={complaint.manufacturing_date} />

        <Info title="Expiry Date" value={complaint.expiry_date} />

        <Info title="Quantity" value={complaint.quantity_affected} />

        <Info title="Quantity Unit" value={complaint.quantity_unit} />

        <Info title="Complaint Type" value={complaint.complaint_type} />

        <Info title="Complaint Date" value={complaint.complaint_date} />

        <Info title="Severity" value={complaint.initial_severity} />

        <Info title="Priority" value={complaint.priority} />

        <Info title="Created At" value={complaint.created_at} />

        <Info title="Updated At" value={complaint.updated_at} />

      </div>

      <div className="mt-8">

        <h2 className="text-xl font-semibold mb-2">
          Complaint Description
        </h2>

        <div className="border rounded p-4 bg-gray-50">
          {complaint.complaint_description || "-"}
        </div>

      </div>

      <div className="mt-8">

        <h2 className="text-xl font-semibold mb-2">
          Suggested Next Action
        </h2>

        <div className="border rounded p-4 bg-gray-50">
          {complaint.suggested_next_action || "-"}
        </div>

      </div>

      <div className="mt-8">

        <h2 className="text-xl font-semibold mb-2">
          Risk Reasoning
        </h2>

        <div className="border rounded p-4 bg-gray-50">
          {complaint.risk_reasoning || "-"}
        </div>

      </div>

    </div>
  );
}

function Info({ title, value }) {
  return (
    <div className="border rounded-lg p-4 shadow-sm">

      <div className="text-gray-500 text-sm">
        {title}
      </div>

      <div className="font-semibold mt-2 break-all">
        {value || "-"}
      </div>

    </div>
  );
}