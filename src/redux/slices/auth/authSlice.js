import { createSlice } from '@reduxjs/toolkit';
import {
  registerUser,
  loginUser,
  forgotPassword,
  verifyOtp,
  resetPassword,
  addvechile,
  createDriver
} from '../../actions/auth/authActions';

const initialState = {
  user: null,
  token: null,
  resetToken: null,        // short-lived token (15 min) for password reset
  pendingEmail: null,      // email used in forgot-password flow
  vechile:null,
  driver:null,
  loading: false,
  error: null,
  message: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.resetToken = null;
      state.pendingEmail = null;
      // state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.message = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
    // Local mock login (dev only)
    loginSuccess: (state, action) => {
      state.user = action.payload;
      state.token = action.payload?.token || null;
      // state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Register ─────────────────────────────────────────────────────────
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
       // Must login separately after registration
       state.user=action.payload.user
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
        state.isAuthenticated = false;
      })

      // ── Login ─────────────────────────────────────────────────────────────
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        // state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.accessToken;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
        state.isAuthenticated = false;
      })

      // ── Forgot Password ───────────────────────────────────────────────────
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingEmail = action.payload.email;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to send OTP';
      })

      // ── Verify OTP ────────────────────────────────────────────────────────
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.resetToken = action.payload.resetToken;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'OTP verification failed';
      })

      // ── Reset Password ────────────────────────────────────────────────────
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.resetToken = null;
        state.pendingEmail = null;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Password reset failed';
      })

      // add vechile
      .addCase(addvechile.pending,(state,action)=>{
        state.loading=true,
        state.error=null

      })
      .addCase(addvechile.fulfilled,(state,action)=>{
        state.loading=false;
        state.vechile=action.payload;
        state.error=null

      })
      .addCase(addvechile.rejected,(state,action)=>{
        state.loading=false;
        state.error=action.payload

      })

      // create driver
      .addCase(createDriver.pending,(state,action)=>{
        state.loading=true;
        state.error=null
      })
      .addCase(createDriver.fulfilled,(state,action)=>{
        state.loading=false;
        state.driver=action.payload;
        state.error=null;
      })
      .addCase(createDriver.rejected,(state,action)=>{
        state.loading=false;
        state.error=action.payload
      })
  },
});

export const { logout, clearError, clearMessage, loginSuccess } = authSlice.actions;
export default authSlice.reducer;
