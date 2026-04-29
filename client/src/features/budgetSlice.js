import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import budgetService from "../services/budgetService";

export const fetchBudgets = createAsyncThunk(
  "budget/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const data = await budgetService.getBudgets();
      return data.budgets;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch budgets");
    }
  }
);

export const addBudget = createAsyncThunk(
  "budget/add",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await budgetService.createBudget(formData);
      return data.budget;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create budget");
    }
  }
);

export const editBudget = createAsyncThunk(
  "budget/edit",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const data = await budgetService.updateBudget(id, formData);
      return data.budget;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update budget");
    }
  }
);

export const removeBudget = createAsyncThunk(
  "budget/remove",
  async (id, { rejectWithValue }) => {
    try {
      await budgetService.deleteBudget(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete budget");
    }
  }
);

const budgetSlice = createSlice({
  name: "budget",
  initialState: { budgets: [], loading: false, error: null },
  reducers: { clearBudgetError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBudgets.fulfilled, (state, action) => { state.loading = false; state.budgets = action.payload; })
      .addCase(fetchBudgets.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(addBudget.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addBudget.fulfilled, (state, action) => { state.loading = false; state.budgets.push(action.payload); })
      .addCase(addBudget.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(editBudget.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(editBudget.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.budgets.findIndex(b => b._id === action.payload._id);
        if (idx !== -1) state.budgets[idx] = action.payload;
      })
      .addCase(editBudget.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(removeBudget.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(removeBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budgets = state.budgets.filter(b => b._id !== action.payload);
      })
      .addCase(removeBudget.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearBudgetError } = budgetSlice.actions;
export default budgetSlice.reducer;
