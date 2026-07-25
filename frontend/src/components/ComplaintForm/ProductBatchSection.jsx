import React from "react";
import { useSelector } from "react-redux";
import FormField from "./FormField";

export default function ProductBatchSection() {
  const complaint = useSelector((state) => state.complaint);
  const highlighted = useSelector((state) => state.complaint.lastUpdatedFields);

  return (
    <div className="mb-5">
      <h3 className="text-xs font-bold tracking-wide text-slate-500 mb-3">
        2. PRODUCT &amp; BATCH IDENTIFICATION
      </h3>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <FormField
          label="Product Name"
          value={complaint.product_name}
          highlighted={highlighted.includes("product_name")}
        />
        <FormField
          label="Product Strength/Grade"
          value={complaint.product_strength_grade}
          highlighted={highlighted.includes("product_strength_grade")}
        />
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <FormField
          label="Batch/Lot Number"
          value={complaint.batch_lot_number}
          highlighted={highlighted.includes("batch_lot_number")}
        />
        <FormField
          label="Manufacturing Date"
          value={complaint.manufacturing_date}
          highlighted={highlighted.includes("manufacturing_date")}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label="Expiry Date"
          value={complaint.expiry_date}
          highlighted={highlighted.includes("expiry_date")}
        />
        <FormField
          label="Quantity Affected"
          value={complaint.quantity_affected}
          unit={complaint.quantity_unit}
          highlighted={highlighted.includes("quantity_affected") || highlighted.includes("quantity_unit")}
        />
      </div>
    </div>
  );
}
