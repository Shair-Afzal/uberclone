import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { signupValidationSchema } from "../../utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../redux/actions/auth/authActions";

export default function SignupScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const handleSignupSubmit = (values) => {
    dispatch(
      registerUser({
        fullName: values.fullName,
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        role: "user",
      })
    )
      .unwrap()
      .then((res) => {
        Alert.alert("Registered!", res.message || "Account created. Please log in.", [
          { text: "Login", onPress: () => navigation.navigate("Login") },
        ]);
      })
      .catch((err) => {
        Alert.alert("Registration Error", err || "Failed to register. Please try again.");
      });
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start your journey</Text>
        </View>

        {/* Formik Setup */}
        <Formik
          initialValues={{ fullName: "", email: "", phone: "", password: "", confirmPassword: "" }}
          validationSchema={signupValidationSchema}
          onSubmit={handleSignupSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <CustomInput
                label="Full Name"
                placeholder="Enter your full name"
                value={values.fullName}
                onChangeText={handleChange("fullName")}
                onBlur={handleBlur("fullName")}
                iconName="person-outline"
                error={touched.fullName && errors.fullName}
              />

              <CustomInput
                label="Email"
                placeholder="Enter email address"
                value={values.email}
                onChangeText={handleChange("email")}
                onBlur={handleBlur("email")}
                keyboardType="email-address"
                iconName="mail-outline"
                error={touched.email && errors.email}
                autoCapitalize="none"
              />

              <CustomInput
                label="Phone Number"
                placeholder="e.g. 03154096721"
                value={values.phone}
                onChangeText={handleChange("phone")}
                onBlur={handleBlur("phone")}
                keyboardType="phone-pad"
                iconName="call-outline"
                error={touched.phone && errors.phone}
              />

              <CustomInput
                label="Password"
                placeholder="Create a password"
                value={values.password}
                onChangeText={handleChange("password")}
                onBlur={handleBlur("password")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.password && errors.password}
                autoCapitalize="none"
              />

              <CustomInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={values.confirmPassword}
                onChangeText={handleChange("confirmPassword")}
                onBlur={handleBlur("confirmPassword")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.confirmPassword && errors.confirmPassword}
                autoCapitalize="none"
              />

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <Button
                  title="Sign Up"
                  onPress={handleSubmit}
                  variant="dark"
                  loading={loading}
                  style={styles.blackBtn}
                />

                {/* Rider Mode Transition - Color Black */}
                <TouchableOpacity
                  style={styles.riderBtn}
                  onPress={() => navigation.navigate("RiderSignup")}
                >
                  <Text style={styles.riderBtnText}>Register as a Driver/Rider Partner</Text>
                </TouchableOpacity>

                {/* Login Link - Color Black */}
                <View style={styles.footerContainer}>
                  <Text style={styles.footerText}>Already have an account? </Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                    <Text style={styles.loginLink}>Sign In</Text>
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
    marginBottom: hp(2),
    padding: wp(1),
  },
  titleContainer: {
    marginBottom: hp(3),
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
  buttonContainer: {
    marginTop: hp(3),
  },
  blackBtn: {
    backgroundColor: Colors.black,
    borderRadius: Radius.xl,
  },
  riderBtn: {
    alignItems: "center",
    marginTop: hp(2),
    padding: hp(1),
  },
  riderBtnText: {
    color: Colors.black, // Color changed to black
    fontSize: FontSize.sm,
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: hp(2),
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
  loginLink: {
    fontSize: FontSize.sm,
    color: Colors.black, // Color changed to black
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});