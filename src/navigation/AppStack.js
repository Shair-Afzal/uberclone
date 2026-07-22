import React from "react";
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

const Stack = createNativeStackNavigator();

export default function AppStack({ onLogout }) {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Stack.Screen>

      <Stack.Screen name="RiderHistory" component={RiderHistoryScreen} />
      <Stack.Screen name="RiderNavigation" component={RiderNavigationScreen} />
      <Stack.Screen name="RideReuest" component={RideRequestScreen} />
      <Stack.Screen name="RiderHome" component={RiderDashboardScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />

      <Stack.Screen name="RideHistory" component={RideHistoryScreen} />
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="Ride" component={RideScreen} />
    </Stack.Navigator>
  );
}



// export default function RiderStack(){
//   return(
//      <Stack.Navigator
//       initialRouteName="RiderHome"

//       screenOptions={{
//         headerShown: false,
//       }}
//     > 
     
    
//     <Stack.Screen name="RiderHistory" component={RiderHistoryScreen}/>
//     <Stack.Screen name="RiderNavigation" component={RiderNavigationScreen}/>
//     <Stack.Screen name="RideReuest" component={RideRequestScreen}/>
//       <Stack.Screen name="RiderHome" component={RiderDashboardScreen}/>
//       <Stack.Screen name="Chat" component={ChatScreen}/>
      
     
   
   
      

    
      
//     </Stack.Navigator>
//   )

// }