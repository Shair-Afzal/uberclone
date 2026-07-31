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


export const  arrivedRide=createAsyncThunk(
    'Ride/arrived',
    async ({rideId},{rejectWithValue})=>{
        try{
            const res=await api.post(ENDPOINTS.ARRIVED_RIDE,{rideId})

            return res.data.data

        }catch(err){
            return rejectWithValue(err)

        }
    }
)

export const startRide=createAsyncThunk(
    'Ride/startride',
    async ({rideId},{rejectWithValue})=>{
        try{
            const res=await api.patch(ENDPOINTS.START_RIDE,{rideId})
            return res.data.data

        }catch(err){
            return rejectWithValue(err)

        }
    }
)

export const completeRide=createAsyncThunk(
    'Ride/completeride',
    async ({rideId},{rejectWithValue})=>{
        try{
            const res=await api.patch(ENDPOINTS.COMPLETE_RIDE,{rideId})

            return res.data.data

        }catch(err){
            return rejectWithValue(err?.response?.data?.message||err?.message)

        }
    }
)

export const getRidebyid=createAsyncThunk(
    'Ride/getride',
    async(rideId,{rejectWithValue})=>{
        try{

            const res=await api.get(`/ride/getridebyid${rideId}`)
            return res.data.data

        }catch(err){
         return rejectWithValue(err?.response?.data?.message||err?.message)
        }

    }
)

export const getallride=createAsyncThunk(
    'Ride/getallride',
    async({page = 1, limit = 10 },{rejectWithValue})=>{
        try{

         const res=await api.get(`/ride/getallrequests?page=${page}$limit=${limit}`)
         return res.data.data

        }catch(err){

         return rejectWithValue(err?.response?.data?.message||err?.message)
        }

    }
)

export const driverhistory=createAsyncThunk(
    'Ride/driverhistory',
    async (driverId,{rejectWithValue})=>{
        try{
            const id = typeof driverId === 'object' ? (driverId?.driverId || driverId?.id) : driverId;
            const res = await api.get(`/ride/driverhistory/${id}`);
            console.log("================ DRIVER HISTORY API RESPONSE ================");
            console.log(JSON.stringify(res.data, null, 2));
            console.log("==============================================================");
            return res.data.data || res.data;

        }catch(err){
            console.log("driverhistory API error:", err?.response?.data || err?.message);
            return rejectWithValue(err?.response?.data?.message || err?.message);
        }
    }
)

