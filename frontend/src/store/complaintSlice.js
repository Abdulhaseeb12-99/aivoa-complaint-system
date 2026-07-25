import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  id: null,
  complaint_source: null,
  customer_name: null,
  product_name: null,
  product_strength_grade: null,
  batch_lot_number: null,
  manufacturing_date: null,
  expiry_date: null,
  quantity_affected: null,
  quantity_unit: null,
  complaint_type: null,
  complaint_date: null,
  complaint_description: null,
  initial_severity: null,
  priority: null,
  suggested_next_action: null,
  risk_reasoning: null,
  status: "Pending Triage",
  loading: false,
  error: null,
  lastUpdatedFields: [],
};

const complaintSlice = createSlice({
  name: "complaint",
  initialState,
  reducers: {
    setComplaint(state, action) {
      return { ...state, ...action.payload, loading: false, error: null };
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    setLastUpdatedFields(state, action) {
      state.lastUpdatedFields = action.payload;
    },
    resetToEmpty() {
      return { ...initialState };
    },
  },
});

export const { setComplaint, setLoading, setError, setLastUpdatedFields, resetToEmpty } =
  complaintSlice.actions;

export default complaintSlice.reducer;
