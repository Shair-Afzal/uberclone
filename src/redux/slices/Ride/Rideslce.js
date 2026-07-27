import { createSlice } from '@reduxjs/toolkit';
import { RideRequest,Acceptridereques,CancelRiderequest } from '../../actions/Ride/Rideaction';



const initialState = {
  Ride:null,
  loading: false,
  error: null,
  message: null,
   currentRide: null,
    pendingRides: [],
};

const rideslice=createSlice({
    name:"Ride",
    initialState,
    reducers:{

   setRideRequest:(state,action)=>{
      state.currentRide = action.payload;
   },

   clearRideRequest:(state)=>{
      state.currentRide = null;
   }

},

    extraReducers:(builder)=>{
        builder
        .addCase(RideRequest.pending,(state,action)=>{
            state.loading=true,
            state.error=null
        })
        .addCase(RideRequest.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload;
            state.error=null
        })
        .addCase(RideRequest.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload;
        })

        .addCase(Acceptridereques.pending,(state)=>{
            state.loading=true;
        })
        .addCase(Acceptridereques.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload;
            state.error=null
        })
        .addCase(Acceptridereques.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })

        .addCase(CancelRiderequest.pending,(state)=>{
            state.loading=true
        })
        .addCase(CancelRiderequest.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload;
        })
        .addCase(CancelRiderequest.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })

    }
})
export const {
   setRideRequest,
   clearRideRequest
}=rideslice.actions;

export default rideslice.reducer