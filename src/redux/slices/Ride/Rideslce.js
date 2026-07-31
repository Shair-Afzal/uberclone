import { createSlice } from '@reduxjs/toolkit';
import { RideRequest,Acceptridereques,CancelRiderequest,arrivedRide,startRide,completeRide,getRidebyid,getallride,driverhistory } from '../../actions/Ride/Rideaction';



const initialState = {
  Ride:null,
  loading: false,
  error: null,
  message: null,
   currentRide: null,
    pendingRides: [],
    cuurentpage:1,
    allrides:[],
    isFetchmore:false,
    totalpages:1,
    driverridehistory:[]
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
            state.currentRide=null;  // clear ride on cancel
        })
        .addCase(CancelRiderequest.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })

        .addCase(arrivedRide.pending,(state,action)=>{
            state.loading=true;
            state.error=null
        })
       
        .addCase(arrivedRide.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload;
            state.error=null
        })
        .addCase(arrivedRide.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })

        .addCase(startRide.pending,(state)=>{
            state.loading=true;
            state.error=null
        })

        .addCase(startRide.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload;

        })
        .addCase(startRide.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })
        .addCase(completeRide.pending,(state)=>{
            state.loading=true;

        })
        .addCase(completeRide.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=null;  // clear ride on complete so banner disappears
        })
        .addCase(completeRide.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload

        })
        .addCase(getRidebyid.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(getRidebyid.fulfilled,(state,action)=>{
            state.loading=false;
            state.currentRide=action.payload
        })
        .addCase(getRidebyid.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload
        })
        .addCase(getallride.pending,(state,action)=>{
            if (action.meta.arg.page === 1) {
         state.loading = true;
          state.error = null;
        } else {
          state.isfetchMore = true;
          state.error = null;
          
        }
         
        })
        .addCase(getallride.fulfilled,(state,action)=>{
            const { docs, page, totalPages,totalDocs  } = action.payload;
            state.loading=false;
            state.error=null;
            state.currentRide=page;
            state.totalpages=totalPages;
            state.isFetchmore=false;
            state.allrides=totalDocs;
            if(page===1){
                state.allrides=docs
            }else{
                const existId=new Set(state.allrides.map(p=>p._id))
                const newdata=docs.filter((p)=>!existId.has(p._id))
                state.allrides=[...state.allrides,...newdata];
            }

        })
        .addCase(getallride.rejected,(state,action)=>{
            state.loading=false;
            state.error=null
        })

        .addCase(driverhistory.pending,(state)=>{
            state.loading=true;
            state.error=null
        })
        .addCase(driverhistory.fulfilled,(state,action)=>{
            state.loading=false;
            state.driverridehistory=action.payload;
            state.error=null
        })
        .addCase(driverhistory.rejected,(state,action)=>{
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