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
import { forgotPasswordValidationSchema } from "../../utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import { forgotPassword } from "../../redux/actions/auth/authActions";

export default function ForgotPasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const handleSubmit = (values) => {
    dispatch(forgotPassword({ email: values.email.trim() }))
      .unwrap()
      .then((res) => {
        // Pass email to VerifyOtp so it can send it to the verifyOtp API
        navigation.navigate("VerifyOtp", {
          email: values.email.trim(),
          mode: "resetPassword",
        });
      })
      .catch((err) => {
        Alert.alert("Error", err || "Failed to send OTP. Please try again.");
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
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>
            Enter your registered email address. We will send you a verification code.
          </Text>
        </View>

        {/* Formik */}
        <Formik
          initialValues={{ email: "" }}
          validationSchema={forgotPasswordValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit: formikSubmit, values, errors, touched }) => (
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

              <View style={styles.buttonContainer}>
                <Button
                  title="Send Verification Code"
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
