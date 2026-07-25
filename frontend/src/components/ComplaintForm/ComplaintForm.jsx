import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { RotateCcw, Save } from "lucide-react";
import OriginSection from "./OriginSection";
import ProductBatchSection from "./ProductBatchSection";
import ComplaintDetailsSection from "./ComplaintDetailsSection";
import AssessmentSection from "./AssessmentSection";
import { saveComplaint, fetchCompleteness } from "../../store/thunks";
import { resetToEmpty } from "../../store/complaintSlice";
const statusStyles = {
  "Pending Triage": "bg-amber-50 text-amber-700 border-amber-200",
  "Under Investigation": "bg-brand-50 text-brand-700 border-brand-100",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function ComplaintForm() {
  const dispatch = useDispatch();
  const { id, status } = useSelector((state) => state.complaint);
  const completeness = useSelector((state) => state.ui.completeness);


const handleReset = () => {
  dispatch(resetToEmpty());
};

  const handleSave = async () => {
    if (!id) return;
    await dispatch(fetchCompleteness(id));
    dispatch(saveComplaint(id));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-1">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Log Customer Complaint</h2>
          <p className="text-xs text-slate-400">API &amp; FDF Quality Assurance Module</p>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
            statusStyles[status] || statusStyles["Pending Triage"]
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto scrollbar-thin pr-1">
        <OriginSection />
        <div className="h-px bg-slate-100 my-1" />
        <ProductBatchSection />
        <div className="h-px bg-slate-100 my-1" />
        <ComplaintDetailsSection />
        <div className="h-px bg-slate-100 my-1" />
        <AssessmentSection />
      </div>

      {completeness && !completeness.is_complete && (
        <div className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
          Missing fields before this can be saved: {completeness.missing_fields.join(", ")}
        </div>
      )}

      <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-600 px-3 py-2 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <RotateCcw size={15} /> Reset Form
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 text-sm font-medium text-white bg-brand-600 px-4 py-2 rounded-md hover:bg-brand-700 transition-colors"
        >
          <Save size={15} /> Save Complaint
        </button>
      </div>
    </div>
  );
}
