import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import reportService from "../services/reportService";

export const fetchSummary = createAsyncThunk(
  "report/fetchSummary",
  async (params, { rejectWithValue }) => {
    try {
      return await reportService.getSummary(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch summary");
    }
  }
);

export const fetchCategoryReport = createAsyncThunk(
  "report/fetchCategory",
  async (params, { rejectWithValue }) => {
    try {
      return await reportService.getCategoryReport(params);
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch category report");
    }
  }
);

export const fetchBudgetReport = createAsyncThunk(
  "report/fetchBudget",
  async (_, { rejectWithValue }) => {
    try {
      return await reportService.getBudgetReport();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch budget report");
    }
  }
);

export const fetchTrends = createAsyncThunk(
  "report/fetchTrends",
  async (_, { rejectWithValue }) => {
    try {
      return await reportService.getTrends();
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch trends");
    }
  }
);

const reportSlice = createSlice({
  name: "report",
  initialState: {
    summary: { income: 0, expense: 0, balance: 0 },
    categoryReport: [],
    budgetReport: [],
    trends: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSummary.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchSummary.fulfilled, (state, action) => { state.loading = false; state.summary = action.payload; })
      .addCase(fetchSummary.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchCategoryReport.pending, (state) => { state.loading = true; })
      .addCase(fetchCategoryReport.fulfilled, (state, action) => { state.loading = false; state.categoryReport = action.payload.categories; })
      .addCase(fetchCategoryReport.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchBudgetReport.pending, (state) => { state.loading = true; })
      .addCase(fetchBudgetReport.fulfilled, (state, action) => { state.loading = false; state.budgetReport = action.payload.budgets; })
      .addCase(fetchBudgetReport.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchTrends.pending, (state) => { state.loading = true; })
      .addCase(fetchTrends.fulfilled, (state, action) => { state.loading = false; state.trends = action.payload.trends; })
      .addCase(fetchTrends.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export default reportSlice.reducer;
