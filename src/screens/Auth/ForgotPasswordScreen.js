import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { validateForgotPassword } from "../../utils/Validation";

export default function ForgotPasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const handleForgotPasswordSubmit = (values) => {
    console.log("Forgot password for:", values.emailOrPhone);
    navigation.navigate("VerifyOtp", { destination: values.emailOrPhone });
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
        {/* Back Button Vector Icon */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={FontSize.xl} color={Colors.text} />
        </TouchableOpacity>

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>Enter your email or phone number to retrieve your password</Text>
        </View>

        {/* Formik Setup */}
        <Formik
          initialValues={{ emailOrPhone: "" }}
          validate={validateForgotPassword}
          onSubmit={handleForgotPasswordSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <CustomInput
                label="Email or Phone Number"
                placeholder="Enter email or phone number"
                value={values.emailOrPhone}
                onChangeText={handleChange("emailOrPhone")}
                onBlur={handleBlur("emailOrPhone")}
                keyboardType="default"
                iconName="mail-outline"
                error={touched.emailOrPhone && errors.emailOrPhone}
                autoCapitalize="none"
              />

              {/* Action Button */}
              <View style={styles.buttonContainer}>
                <Button
                  title="Send Verification Code"
                  onPress={handleSubmit}
                  variant="dark"
                  style={styles.blackBtn}
                />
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
    lineHeight: hp(2.5),
  },
  formContainer: {
    flex: 1,
    justifyContent: "flex-start",
  },
  buttonContainer: {
    marginTop: hp(4),
  },
  blackBtn: {
    backgroundColor: Colors.black,
    borderRadius: Radius.xl,
  },
});
