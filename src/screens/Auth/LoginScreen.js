import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { loginValidationSchema } from "../../utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess } from "../../redux/slices/auth/authSlice";
import { loginUser } from "../../redux/actions/auth/authActions";
import { showErrorToast, showSuccessToast } from "../../utils/Toast";
import { socket } from "../../socket/socket";

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const handleLoginSubmit = async (values) => {
    const email = values.email?.trim().toLowerCase();
    const password = values.password?.trim();
    // console.log("poressed",email,password)
    try{
      const res=await dispatch(loginUser({email,password})).unwrap()
      showSuccessToast("login successfully")
      // console.log(res)
      socket.connect();
      return res


    }catch(err){
      console.log("err",err)
      showErrorToast(err||"login failed")


    }
   

    // Dispatch API Login Action — RootNavigation listens to Redux and auto-redirects
    
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + hp(2), paddingBottom: insets.bottom + hp(2) }
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={FontSize.xl} color={Colors.text} />
        </TouchableOpacity>

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey</Text>
        </View>

        {/* Formik Setup */}
        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={loginValidationSchema}
          onSubmit={(values)=>handleLoginSubmit(values)}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <CustomInput
                label="Email Address"
                placeholder="Enter your email"
                value={values.email}
                onChangeText={handleChange("email")}
                onBlur={handleBlur("email")}
                keyboardType="email-address"
                iconName="mail-outline"
                error={touched.email && errors.email}
                autoCapitalize="none"
              />

              <CustomInput
                label="Password"
                placeholder="Enter your password"
                value={values.password}
                onChangeText={handleChange("password")}
                onBlur={handleBlur("password")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.password && errors.password}
                autoCapitalize="none"
              />

              {/* Forgot Password Link - Colored Black */}
              <TouchableOpacity
                style={styles.forgotBtn}
                onPress={() => navigation.navigate("ForgotPassword")}
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <Button
                  title="Sign In"
                  onPress={()=>handleSubmit(values)}
                  variant="dark"
                  loading={loading}
                  style={styles.blackBtn}
                />

                {/* Signup Link - Colored Black */}
                <View style={styles.footerContainer}>
                  <Text style={styles.footerText}>Don't have an account? </Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                    <Text style={styles.signupLink}>Sign Up</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </Formik>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: wp(6),
    justifyContent: "space-between",
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: hp(3),
    padding: wp(1),
  },
  titleContainer: {
    marginBottom: hp(4),
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "bold",
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textLight,
    marginTop: hp(0.5),
  },
  formContainer: {
    flex: 1,
    justifyContent: "flex-start",
  },
  forgotBtn: {
    alignSelf: "flex-end",
    marginTop: hp(1),
    marginBottom: hp(3),
  },
  forgotText: {
    color: Colors.black, // Color changed to black
    fontSize: FontSize.sm,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  buttonContainer: {
    marginTop: hp(4),
  },
  blackBtn: {
    backgroundColor: Colors.black,
    borderRadius: Radius.xl,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: hp(3),
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
  signupLink: {
    fontSize: FontSize.sm,
    color: Colors.black, // Color changed to black
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});