import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import transactionService from "../services/transactionService";

export const fetchTransactions = createAsyncThunk(
  "transaction/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      const data = await transactionService.getTransactions(params);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch transactions");
    }
  }
);

export const addTransaction = createAsyncThunk(
  "transaction/add",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await transactionService.createTransaction(formData);
      return data.transaction;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create transaction");
    }
  }
);

export const editTransaction = createAsyncThunk(
  "transaction/edit",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const data = await transactionService.updateTransaction(id, formData);
      return data.transaction;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update transaction");
    }
  }
);

export const removeTransaction = createAsyncThunk(
  "transaction/remove",
  async (id, { rejectWithValue }) => {
    try {
      await transactionService.deleteTransaction(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete transaction");
    }
  }
);

const transactionSlice = createSlice({
  name: "transaction",
  initialState: { transactions: [], total: 0, pages: 1, loading: false, error: null },
  reducers: { clearTransactionError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
      })
      .addCase(fetchTransactions.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(addTransaction.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addTransaction.fulfilled, (state, action) => { state.loading = false; state.transactions.unshift(action.payload); state.total += 1; })
      .addCase(addTransaction.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(editTransaction.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(editTransaction.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.transactions.findIndex(t => t._id === action.payload._id);
        if (idx !== -1) state.transactions[idx] = action.payload;
      })
      .addCase(editTransaction.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(removeTransaction.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(removeTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = state.transactions.filter(t => t._id !== action.payload);
        state.total = Math.max(0, state.total - 1);
      })
      .addCase(removeTransaction.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearTransactionError } = transactionSlice.actions;
export default transactionSlice.reducer;
