import React, { useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/Home/HomeScreen";
import SearchScreen from "../screens/Search/SearchScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import RideScreen from "../screens/Ride/RideScreen";
import RideHistoryScreen from "../screens/RideHistory/Ridehistory";
import RideRequestScreen from "../screens/RideReuest/RideRequest";
import RiderDashboardScreen from "../screens/Dashboard/RiderDashboard";
import RiderHistoryScreen from "../screens/RiderHistory/RideHIstory";
import RiderNavigationScreen from "../screens/RiderNavigation/RiderNavigationScreen";
import ChatScreen from "../screens/Chat/ChatScreen";
import EditProfileScreen from "../screens/EditProfile/EditProfile";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
const Stack = createNativeStackNavigator();
export default function RiderStack({ onLogout }){
    const {currentRide}=useSelector(state=>state.Ride)
    const navigation = useNavigation();

    useEffect(() => {
        if(currentRide !== null){
        const timer = setTimeout(() => {
            navigation.navigate("RideReuest");
        }, 5000);
    

        return () => clearTimeout(timer);
    }
    }, [currentRide]);

    return (
        <Stack.Navigator
            initialRouteName="RiderHome"
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="RiderHistory" component={RiderHistoryScreen} />
            <Stack.Screen name="RiderNavigation" component={RiderNavigationScreen} />
            <Stack.Screen name="RideReuest" component={RideRequestScreen} />
            <Stack.Screen name="RiderHome">
                {(props) => <RiderDashboardScreen {...props} onLogout={onLogout} />}
            </Stack.Screen>
            <Stack.Screen name="Chat" component={ChatScreen} />
        </Stack.Navigator>
    );
}