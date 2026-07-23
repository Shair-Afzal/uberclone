import { createSlice } from '@reduxjs/toolkit';
import { RideRequest } from '../../actions/Ride/Rideaction';



const initialState = {
  Ride:null,
  loading: false,
  error: null,
  message: null,
};

const rideslice=createSlice({
    name:"Ride",
    initialState,

    extraReducers:(builder)=>{
        builder
        .addCase(RideRequest.pending,(state,action)=>{
            state.loading=true,
            state.error=null
        })
        .addCase(RideRequest.fulfilled,(state,action)=>{
            state.loading=false;
            state.Ride=action.payload;
            state.error=null
        })
        .addCase(RideRequest.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload;
        })

    }
})

export default rideslice.reducer