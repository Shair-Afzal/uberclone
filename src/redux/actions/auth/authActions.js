import { createAsyncThunk } from '@reduxjs/toolkit';
import api, { setAuthToken } from '../../../axios/api';
import { ENDPOINTS } from '../../../axios/endpoints';

// ── Register ────────────────────────────────────────────────────────────────
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post(ENDPOINTS.REGISTER, userData);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      return rejectWithValue(message);
    }
  }
);

// ── Login ────────────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post(ENDPOINTS.LOGIN, credentials);
     
      const token = response.data?.data?.accessToken;

      if (!token) {
        return rejectWithValue('No access token returned by server');
      }
      
     setAuthToken(token)
     
      return response.data.data

      
    

     
      
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      return rejectWithValue(message);
    }
  }
);

// ── Forgot Password ──────────────────────────────────────────────────────────
export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await api.post(ENDPOINTS.FORGOT_PASSWORD, { email });
      return {
        email,
        message: response.data?.message || 'OTP sent to your email',
      };
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to send OTP';
      return rejectWithValue(message);
    }
  }
);

// ── Verify OTP ───────────────────────────────────────────────────────────────
export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const response = await api.post(ENDPOINTS.VERIFY_OTP, { email, otp });
      // Expect server to return a short-lived resetToken (15 min)
      const resetToken = response.data?.data?.resetToken || response.data?.data?.token || null;
      return {
        resetToken,
        message: response.data?.message || 'OTP verified successfully',
      };
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Invalid OTP';
      return rejectWithValue(message);
    }
  }
);

// ── Reset Password ───────────────────────────────────────────────────────────
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ resettoken, newpassword, confirmpassword }, { rejectWithValue }) => {
    try {
      const response = await api.post(ENDPOINTS.RESET_PASSWORD, {
        resettoken,
        newpassword,
        confirmpassword,
      });
      return {
        message: response.data?.message || 'Password reset successfully',
      };
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Password reset failed';
      return rejectWithValue(message);
    }
  }
);

export const addvechile=createAsyncThunk(
  'auth/addvechile',
  async ({driverId,vehicleType,company,model,color,plateNumber,year},{rejectWithValue})=>{
    try{

      const res=await api.post(ENDPOINTS.ADD_VECHILE,{driverId,vehicleType,company,model,color,plateNumber,year});
      return res.data.data

    }catch(err){
      rejectWithValue(err?.res?.data?.message||"add vechile failed")

    }
  }
)

export const createDriver=createAsyncThunk(
  'auth/createdriver',
  async ({licenseNumber,vehicleId,userId},{rejectWithValue})=>{
    try{
      const res=await api.post(ENDPOINTS.CREATE_DRIVER,{licenseNumber,vehicleId,userId});
      return res.data.data

    }catch(err){
      rejectWithValue(err?.data?.message||err?.message||"error in creating driver")

    }

  }

)

// ── Helpers ──────────────────────────────────────────────────────────────────
function decodeBase64Url(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let buffer = '';
  let bc = 0, bs = 0;
  for (let i = 0; i < str.length; i++) {
    const body = chars.indexOf(str.charAt(i));
    if (body === -1) continue;
    bs = bc % 4 ? bs * 64 + body : body;
    if (bc++ % 4) buffer += String.fromCharCode(255 & (bs >> (-2 * bc & 6)));
  }
  return buffer;
}
