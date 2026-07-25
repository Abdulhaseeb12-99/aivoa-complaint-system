import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { UploadCloud, FileText } from "lucide-react";
import { uploadDocument, sendChatMessage } from "../../store/thunks";

export default function DocumentDropzone() {
  const dispatch = useDispatch();
  const complaintId = useSelector((state) => state.complaint.id);
  const isExtracting = useSelector((state) => state.ui.isExtracting);
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedText, setPastedText] = useState("");

const handleFiles = (files) => {
  const file = files?.[0];

  if (!file) return;

  dispatch(uploadDocument(complaintId, file));
};

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handlePasteSubmit = () => {
    if (!pastedText.trim() || !complaintId) return;
    dispatch(sendChatMessage(complaintId, pastedText.trim()));
    setPastedText("");
    setShowPasteBox(false);
  };

  return (
    <div className="mb-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg py-6 px-4 text-center cursor-pointer transition-colors ${
          isDragging ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:border-brand-300"
        } ${isExtracting ? "opacity-60 pointer-events-none" : ""}`}
      >
        <UploadCloud className="mx-auto mb-2 text-brand-500" size={26} />
        <p className="text-sm text-slate-600">
          Drag &amp; drop complaint document here
          <br />
          <span className="text-brand-600 font-medium">or click to browse</span>
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.eml"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <div className="flex items-center gap-2 my-3">
        <div className="h-px bg-slate-200 flex-1" />
        <span className="text-xs text-slate-400">OR</span>
        <div className="h-px bg-slate-200 flex-1" />
      </div>

      {!showPasteBox ? (
        <button
          onClick={() => setShowPasteBox(true)}
          className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-md py-2.5 hover:bg-slate-50 transition-colors"
        >
          <FileText size={15} /> Paste Complaint Text / Email
        </button>
      ) : (
        <div className="space-y-2">
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste complaint text or email content here..."
            className="w-full text-sm border border-slate-200 rounded-md p-2.5 min-h-[90px] focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handlePasteSubmit}
              className="flex-1 text-sm font-medium text-white bg-brand-600 rounded-md py-2 hover:bg-brand-700"
            >
              Extract from Text
            </button>
            <button
              onClick={() => setShowPasteBox(false)}
              className="text-sm font-medium text-slate-600 border border-slate-200 rounded-md px-3 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2 mt-3">
        Supported formats: PDF, DOCX, TXT, EML — Max file size: 10MB
      </p>
    </div>
  );
}
