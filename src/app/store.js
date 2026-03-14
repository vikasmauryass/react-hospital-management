import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import userReducer from "../features/users/userSlice"; // ← add this

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer, // ← add this
  },
});