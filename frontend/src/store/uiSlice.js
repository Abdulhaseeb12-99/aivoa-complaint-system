import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  extractionProgress: 0, // 0-100
  extractionStage: "", // e.g. "Analyzing document content and extracting key details..."
  isExtracting: false,
  completeness: null, // { is_complete, missing_fields }
  duplicates: [], // list of potential duplicate matches
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    startExtraction(state) {
      state.isExtracting = true;
      state.extractionProgress = 10;
      state.extractionStage = "Analyzing document content and extracting key details...";
    },
    setExtractionProgress(state, action) {
      state.extractionProgress = action.payload.progress;
      state.extractionStage = action.payload.stage;
    },
    finishExtraction(state) {
      state.isExtracting = false;
      state.extractionProgress = 100;
      state.extractionStage = "Done";
    },
    setCompleteness(state, action) {
      state.completeness = action.payload;
    },
    setDuplicates(state, action) {
      state.duplicates = action.payload;
    },
  },
});

export const {
  startExtraction,
  setExtractionProgress,
  finishExtraction,
  setCompleteness,
  setDuplicates,
} = uiSlice.actions;

export default uiSlice.reducer;
