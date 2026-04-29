import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import categoryService from "../services/categoryService";

export const fetchCategories = createAsyncThunk(
  "category/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const data = await categoryService.getCategories();
      return data.categories;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch categories");
    }
  }
);

export const addCategory = createAsyncThunk(
  "category/add",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await categoryService.createCategory(formData);
      return data.category;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create category");
    }
  }
);

export const editCategory = createAsyncThunk(
  "category/edit",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const data = await categoryService.updateCategory(id, formData);
      return data.category;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update category");
    }
  }
);

export const removeCategory = createAsyncThunk(
  "category/remove",
  async (id, { rejectWithValue }) => {
    try {
      await categoryService.deleteCategory(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete category");
    }
  }
);

const categorySlice = createSlice({
  name: "category",
  initialState: { categories: [], loading: false, error: null },
  reducers: { clearCategoryError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCategories.fulfilled, (state, action) => { state.loading = false; state.categories = action.payload; })
      .addCase(fetchCategories.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(addCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addCategory.fulfilled, (state, action) => { state.loading = false; state.categories.unshift(action.payload); })
      .addCase(addCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(editCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(editCategory.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.categories.findIndex(c => c._id === action.payload._id);
        if (idx !== -1) state.categories[idx] = action.payload;
      })
      .addCase(editCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(removeCategory.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(removeCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = state.categories.filter(c => c._id !== action.payload);
      })
      .addCase(removeCategory.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearCategoryError } = categorySlice.actions;
export default categorySlice.reducer;
