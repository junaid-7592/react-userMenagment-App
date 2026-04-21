import { createSlice } from "@reduxjs/toolkit";

const initialState = {  //when page refresh Redux state reset using localStorage
  user: JSON.parse(localStorage.getItem("user")) || null,
  token: localStorage.getItem("token") || null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
     setCredentials: (state, action) => {  // set token and user name in redux State
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Clear the httpOnly refresh token cookie via the backend
      
      fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include"
      }).catch(() => { /* ignore errors during logout */ });
    }
  }
});

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;