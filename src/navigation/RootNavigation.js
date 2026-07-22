import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import AuthStack from "./AuthStack";
import AppStack from "./AppStack";
import RiderStack from "./RiderAppstack";
import { logout } from "../redux/slices/auth/authSlice";

export default function RootNavigation() {
    const dispatch = useDispatch();
    const { token, user } = useSelector((state) => state.auth);
    
 console.log(token,user)
    const handleLogout = () => {
        dispatch(logout());
       
    };

    const renderStack = () => {
        if (token) {
            if (user?.role === "driver") {
                return <RiderStack onLogout={handleLogout} />;
            }
            // Defaults to AppStack for "user" or other roles
            return <AppStack onLogout={handleLogout} />;
        }

        return <AuthStack />;
    };

    return (
        <NavigationContainer>
            {renderStack()}
        </NavigationContainer>
    );
}