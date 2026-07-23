import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './auth/authSlice';
import rideReducer from "./Ride/Rideslce"

const rootReducer = combineReducers({
  auth: authReducer,
  Ride:rideReducer
});

export default rootReducer;
