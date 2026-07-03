import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/Home/HomeScreen";
import SearchScreen from "../screens/Search/SearchScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import RideScreen from "../screens/Ride/RideScreen";
import RideHistoryScreen from "../screens/RideHistory/Ridehistory";
import RideRequestScreen from "../screens/RideReuest/RideRequest";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
      }}
    >
    <Stack.Screen name="RideReuest" component={RideRequestScreen}/>
    <Stack.Screen name="RideHistory" component={RideHistoryScreen}/>

      <Stack.Screen name="Home" component={HomeScreen} />

      <Stack.Screen name="Search" component={SearchScreen} />

      <Stack.Screen name="Ride" component={RideScreen} />

      <Stack.Screen name="Profile" component={ProfileScreen} />
      
    </Stack.Navigator>
  );
}