import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import reminderService from "../services/reminderService";

export const fetchReminders = createAsyncThunk(
  "reminder/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const data = await reminderService.getReminders();
      return data.reminders;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch reminders");
    }
  }
);

export const addReminder = createAsyncThunk(
  "reminder/add",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await reminderService.createReminder(formData);
      return data.reminder;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create reminder");
    }
  }
);

export const removeReminder = createAsyncThunk(
  "reminder/remove",
  async (id, { rejectWithValue }) => {
    try {
      await reminderService.deleteReminder(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete reminder");
    }
  }
);

const reminderSlice = createSlice({
  name: "reminder",
  initialState: { reminders: [], loading: false, error: null },
  reducers: { clearReminderError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReminders.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchReminders.fulfilled, (state, action) => { state.loading = false; state.reminders = action.payload; })
      .addCase(fetchReminders.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(addReminder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addReminder.fulfilled, (state, action) => { state.loading = false; state.reminders.unshift(action.payload); })
      .addCase(addReminder.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(removeReminder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(removeReminder.fulfilled, (state, action) => {
        state.loading = false;
        state.reminders = state.reminders.filter(r => r._id !== action.payload);
      })
      .addCase(removeReminder.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearReminderError } = reminderSlice.actions;
export default reminderSlice.reducer;
