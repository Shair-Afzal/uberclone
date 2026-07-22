import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { resetPasswordValidationSchema } from "../../utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import { resetPassword } from "../../redux/actions/auth/authActions";

export default function ChangePasswordScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { loading, resetToken: storedResetToken } = useSelector((state) => state.auth);

  // resetToken arrives either via route param or from Redux (stored after verifyOtp)
  const resetToken = route?.params?.resetToken || storedResetToken;

  const handleSubmit = (values) => {
    if (!resetToken) {
      Alert.alert("Error", "Reset token missing. Please restart the forgot password flow.");
      return;
    }

    dispatch(
      resetPassword({
        resettoken: resetToken,
        newpassword: values.newpassword,
        confirmpassword: values.confirmpassword,
      })
    )
      .unwrap()
      .then((res) => {
        Alert.alert("Success", res.message || "Password updated successfully!", [
          { text: "Login", onPress: () => navigation.navigate("Login") },
        ]);
      })
      .catch((err) => {
        Alert.alert("Error", err || "Failed to reset password. Please try again.");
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
          { paddingTop: insets.top + hp(2), paddingBottom: insets.bottom + hp(2) },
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
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>Enter and confirm your new password below.</Text>
        </View>

        {/* Formik */}
        <Formik
          initialValues={{ newpassword: "", confirmpassword: "" }}
          validationSchema={resetPasswordValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit: formikSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <CustomInput
                label="New Password"
                placeholder="Enter new password"
                value={values.newpassword}
                onChangeText={handleChange("newpassword")}
                onBlur={handleBlur("newpassword")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.newpassword && errors.newpassword}
                autoCapitalize="none"
              />

              <CustomInput
                label="Confirm Password"
                placeholder="Confirm new password"
                value={values.confirmpassword}
                onChangeText={handleChange("confirmpassword")}
                onBlur={handleBlur("confirmpassword")}
                secureTextEntry
                iconName="lock-closed-outline"
                error={touched.confirmpassword && errors.confirmpassword}
                autoCapitalize="none"
              />

              <View style={styles.buttonContainer}>
                <Button
                  title="Update Password"
                  onPress={formikSubmit}
                  variant="dark"
                  loading={loading}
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
