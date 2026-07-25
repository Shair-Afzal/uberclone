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

export const Acceptridereques=createAsyncThunk(
    'Ride/accept',
    async({rideId,driverId },{rejectWithValue})=>{
        try{

            const res=await api.post(ENDPOINTS.ACCEPT_RIDE,{rideId,driverId });
            return res.data.data

        }catch(err){
           return  rejectWithValue(err?.response?.data?.message||err?.message)

        }

    }
)

export const CancelRiderequest=createAsyncThunk(
    'Ride/cancel',
    async({userId,rideId,reason },{rejectWithValue})=>{
        try{

            const res=await api.post(ENDPOINTS.CANCEL_RIDE,{userId,rideId,reason });
            return res.data.data

        }catch(err){
           return  rejectWithValue(err?.response?.data?.message||err?.message)

        }

    }
)