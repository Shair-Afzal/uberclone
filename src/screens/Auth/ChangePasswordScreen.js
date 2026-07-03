import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { validateChangePassword } from "../../utils/Validation";

export default function ChangePasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const handleChangePasswordSubmit = (values) => {
    console.log("Change password submit:", values);
    alert("Password successfully changed!");
    navigation.navigate("Login");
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
          <Text style={styles.title}>Change Password</Text>
          <Text style={styles.subtitle}>Enter your new password below</Text>
        </View>

        {/* Formik Setup */}
        <Formik
          initialValues={{ password: "", confirmPassword: "" }}
          validate={validateChangePassword}
          onSubmit={handleChangePasswordSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <CustomInput
                label="New Password"
                placeholder="Enter new password"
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
                placeholder="Confirm new password"
                value={values.confirmPassword}
                onChangeText={handleChange("confirmPassword")}
                onBlur={handleBlur("confirmPassword")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.confirmPassword && errors.confirmPassword}
                autoCapitalize="none"
              />

              {/* Action Button */}
              <View style={styles.buttonContainer}>
                <Button
                  title="Update Password"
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
