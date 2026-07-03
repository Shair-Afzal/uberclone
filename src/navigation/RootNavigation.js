import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import AuthStack from "./AuthStack";
import AppStack from "./AppStack";

// TEMP: auth false rakha hai abhi (baad mein redux se change hoga)
const isLoggedIn = false;

export default function RootNavigation() {
    return (
        <NavigationContainer>
            {isLoggedIn ? <AuthStack /> : <AppStack />}
        </NavigationContainer>
    );
}