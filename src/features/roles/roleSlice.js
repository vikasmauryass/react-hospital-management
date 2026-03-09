import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createRoleAPI, getRolesAPI } from "./roleAPI";

export const fetchRoles = createAsyncThunk("roles/fetch", async () => {
  return await getRolesAPI();
});

export const createRole = createAsyncThunk("roles/create", async (data) => {
  return await createRoleAPI(data);
});

const roleSlice = createSlice({
  name: "roles",
  initialState: {
    roles: [],
    loading: false,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.roles = action.payload;
        state.loading = false;
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.roles.push(action.payload);
      });
  },
});

export default roleSlice.reducer;