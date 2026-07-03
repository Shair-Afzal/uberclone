import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../screens/Home/HomeScreen";
import SearchScreen from "../screens/Search/SearchScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import { Colors, FontSize, hp } from "../constants";
import RideScreen from "../screens/Ride/RideScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === "Home") iconName = "home";
          else if (route.name === "Search") iconName = "search";
          else if (route.name === "Profile") iconName = "person";

          return <Ionicons name={iconName} size={FontSize.lg} color={color} />;
        },
        tabBarActiveTintColor: Colors.black,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          height: hp(8.5),
          borderTopWidth: 1.5,
          borderTopColor: Colors.border,
          backgroundColor: Colors.white,
          paddingBottom: hp(1.5),
          paddingTop: hp(1),
        },
        tabBarLabelStyle: {
          fontSize: hp(1.4),
          fontWeight: "600",
        },
      })}
    >
        <Tab.Screen name="Profile" component={ProfileScreen} 
      options={{
          tabBarStyle: { display: "none" } // Hide tab bar on home screen to let bottom sheet fit perfectly
        }}
      />
        <Tab.Screen name="Ride" component={RideScreen}
         options={{
          tabBarStyle: { display: "none" } // Hide tab bar on home screen to let bottom sheet fit perfectly
        }}
        />
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{
          tabBarStyle: { display: "none" } // Hide tab bar on home screen to let bottom sheet fit perfectly
        }}
      />
      <Tab.Screen name="Search" component={SearchScreen}
       options={{
          tabBarStyle: { display: "none" } // Hide tab bar on home screen to let bottom sheet fit perfectly
        }}
       />
      
      
    </Tab.Navigator>
  );
}