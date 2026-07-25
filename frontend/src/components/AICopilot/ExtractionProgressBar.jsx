import React from "react";
import { useSelector } from "react-redux";

export default function ExtractionProgressBar() {
  const { isExtracting, extractionProgress, extractionStage } = useSelector((state) => state.ui);

  if (!isExtracting) return null;

  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-slate-500 mb-1.5">EXTRACTION PROGRESS</p>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 transition-all duration-500 ease-out"
          style={{ width: `${extractionProgress}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-1.5">{extractionStage}</p>
    </div>
  );
}
