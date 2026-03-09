import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
// import api from "../../api/apiService";
import api from "../../api/Apiservice";

// ─── Thunks ────────────────────────────────────────────────────────────────

export const getUsers = createAsyncThunk("users/getUsers", async (_, { rejectWithValue }) => {
  try {
    return await api.get("/users");
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
  }
});

export const getPharmacies = createAsyncThunk("users/getPharmacies", async (_, { rejectWithValue }) => {
  try {
    return await api.get("/pharmacy");
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch pharmacies");
  }
});

export const addUser = createAsyncThunk("users/addUser", async (userData, { rejectWithValue }) => {
  try {
    return await api.post("/auth/register", userData);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to create user");
  }
});

export const updateUser = createAsyncThunk("users/updateUser", async ({ id, data }, { rejectWithValue }) => {
  try {
    return await api.put(`/users/${id}`, data);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to update user");
  }
});

export const removeUser = createAsyncThunk("users/removeUser", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/users/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to delete user");
  }
});

// ─── Slice ─────────────────────────────────────────────────────────────────

const userSlice = createSlice({
  name: "users",
  initialState: {
    list: [],
    pharmacies: [],
    loading: false,
    pharmaciesLoading: false,
    creating: false,
    updating: false,
    deleting: false,
    error: null,
    createError: null,
  },
  reducers: {
    clearCreateError: (state) => { state.createError = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // getUsers
    builder
      .addCase(getUsers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getUsers.fulfilled, (state, { payload }) => { state.loading = false; state.list = payload; })
      .addCase(getUsers.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });

    // getPharmacies
    builder
      .addCase(getPharmacies.pending, (state) => { state.pharmaciesLoading = true; })
      .addCase(getPharmacies.fulfilled, (state, { payload }) => { state.pharmaciesLoading = false; state.pharmacies = payload; })
      .addCase(getPharmacies.rejected, (state) => { state.pharmaciesLoading = false; });

    // addUser
    builder
      .addCase(addUser.pending, (state) => { state.creating = true; state.createError = null; })
      .addCase(addUser.fulfilled, (state, { payload }) => {
        state.creating = false;
        state.list.unshift(payload.user || payload);
      })
      .addCase(addUser.rejected, (state, { payload }) => { state.creating = false; state.createError = payload; });

    // updateUser
    builder
      .addCase(updateUser.pending, (state) => { state.updating = true; })
      .addCase(updateUser.fulfilled, (state, { payload }) => {
        state.updating = false;
        const updated = payload.user || payload;
        const idx = state.list.findIndex((u) => u._id === updated._id);
        if (idx !== -1) state.list[idx] = updated;
      })
      .addCase(updateUser.rejected, (state, { payload }) => { state.updating = false; state.error = payload; });

    // removeUser
    builder
      .addCase(removeUser.pending, (state) => { state.deleting = true; })
      .addCase(removeUser.fulfilled, (state, { payload }) => {
        state.deleting = false;
        state.list = state.list.filter((u) => u._id !== payload);
      })
      .addCase(removeUser.rejected, (state, { payload }) => { state.deleting = false; state.error = payload; });
  },
});

export const { clearCreateError, clearError } = userSlice.actions;
export default userSlice.reducer;