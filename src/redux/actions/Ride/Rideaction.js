import { createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../axios/api';
import { ENDPOINTS } from '../../../axios/endpoints';


export const RideRequest=createAsyncThunk(
    'Ride/riderequest',
    
    async ({
        userId,
        pickupLocation,
        destination,
        pickupCoordinates,
        destinationCoordinates,
        distance,
        duration,
        fare,
        rideType,
        paymentMethod
    } ,{rejectWithValue})=>{
        try{
            const res=await api.post(ENDPOINTS.RIDE_REQUEST,{
        userId,
        pickupLocation,
        destination,
        pickupCoordinates,
        destinationCoordinates,
        distance,
        duration,
        fare,
        rideType,
        paymentMethod
    } );
            return res.data.data

        }catch(err){
            console.log("error",err?.message)
            rejectWithValue(err?.response?.data?.message||err?.message)

        }

    }
)