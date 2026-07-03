import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import * as DocumentPicker from "expo-document-picker";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { validateRiderSignup } from "../../utils/Validation";

export default function RiderSignupScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);

  const handleNextStep = (validateForm, setTouched) => {
    validateForm().then((errors) => {
      setTouched({
        fullName: true,
        emailOrPhone: true,
        password: true,
      });

      if (!errors.fullName && !errors.emailOrPhone && !errors.password) {
        setStep(2);
      }
    });
  };

  const handleDocumentPick = async (setFieldValue, setFieldTouched) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setFieldValue("licenseUri", file.uri);
        setFieldValue("licenseName", file.name);
        setFieldTouched("licenseUri", true, false);
      }
    } catch (error) {
      console.log("Error picking document:", error);
    }
  };

  const handleRiderSubmit = (values) => {
    console.log("Rider Signup Submitted:", values);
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
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step === 2) {
              setStep(1);
            } else {
              navigation.goBack();
            }
          }}
        >
          <Ionicons name="chevron-back" size={FontSize.xl} color={Colors.text} />
        </TouchableOpacity>

        {/* Header Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Rider Partner SignUp</Text>
          <Text style={styles.subtitle}>
            {step === 1 ? "Step 1 of 2: Personal Details" : "Step 2 of 2: Vehicle & License Details"}
          </Text>
        </View>

        {/* Formik Form */}
        <Formik
          initialValues={{
            step: step,
            fullName: "",
            emailOrPhone: "",
            password: "",
            vehicleType: "", // Car or Bike
            vehicleModel: "",
            vehicleNumber: "",
            vehicleColor: "",
            vehicleCondition: "",
            licenseUri: "",
            licenseName: "",
          }}
          validate={(values) => {
            values.step = step;
            return validateRiderSignup(values);
          }}
          onSubmit={handleRiderSubmit}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, validateForm, setTouched, setFieldValue, setFieldTouched }) => (
            <View style={styles.formContainer}>
              {step === 1 ? (
                // STEP 1: Personal Details
                <View>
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

                  <View style={styles.buttonContainer}>
                    <Button
                      title="Continue"
                      onPress={() => handleNextStep(validateForm, setTouched)}
                      variant="dark"
                      style={styles.blackBtn}
                    />
                  </View>
                </View>
              ) : (
                // STEP 2: Vehicle & Document details
                <View>
                  {/* Vehicle Type Selector (Bike / Car) */}
                  <Text style={styles.label}>Vehicle Type</Text>
                  <View style={styles.selectorContainer}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[
                        styles.selectorOption,
                        values.vehicleType === "Bike" && styles.selectedOption,
                      ]}
                      onPress={() => {
                        setFieldValue("vehicleType", "Bike");
                        setFieldTouched("vehicleType", true, false);
                      }}
                    >
                      <Ionicons
                        name="bicycle"
                        size={FontSize.lg}
                        color={values.vehicleType === "Bike" ? Colors.white : Colors.text}
                      />
                      <Text
                        style={[
                          styles.selectorText,
                          values.vehicleType === "Bike" && styles.selectedSelectorText,
                        ]}
                      >
                        Bike
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[
                        styles.selectorOption,
                        values.vehicleType === "Car" && styles.selectedOption,
                      ]}
                      onPress={() => {
                        setFieldValue("vehicleType", "Car");
                        setFieldTouched("vehicleType", true, false);
                      }}
                    >
                      <Ionicons
                        name="car"
                        size={FontSize.lg}
                        color={values.vehicleType === "Car" ? Colors.white : Colors.text}
                      />
                      <Text
                        style={[
                          styles.selectorText,
                          values.vehicleType === "Car" && styles.selectedSelectorText,
                        ]}
                      >
                        Car
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {touched.vehicleType && errors.vehicleType && (
                    <Text style={styles.errorText}>{errors.vehicleType}</Text>
                  )}

                  <CustomInput
                    label="Vehicle Model"
                    placeholder="e.g. Honda Civic, CD 70"
                    value={values.vehicleModel}
                    onChangeText={handleChange("vehicleModel")}
                    onBlur={handleBlur("vehicleModel")}
                    iconName="information-circle-outline"
                    error={touched.vehicleModel && errors.vehicleModel}
                  />

                  <CustomInput
                    label="Vehicle Number Plate"
                    placeholder="e.g. ABC-1234"
                    value={values.vehicleNumber}
                    onChangeText={handleChange("vehicleNumber")}
                    onBlur={handleBlur("vehicleNumber")}
                    iconName="qr-code-outline"
                    error={touched.vehicleNumber && errors.vehicleNumber}
                    autoCapitalize="characters"
                  />

                  <CustomInput
                    label="Vehicle Color"
                    placeholder="e.g. Black, White, Red"
                    value={values.vehicleColor}
                    onChangeText={handleChange("vehicleColor")}
                    onBlur={handleBlur("vehicleColor")}
                    iconName="color-palette-outline"
                    error={touched.vehicleColor && errors.vehicleColor}
                  />

                  {/* Vehicle Condition Selector */}
                  <Text style={styles.label}>Vehicle Condition</Text>
                  <View style={styles.selectorContainer}>
                    {["Excellent", "Good", "Fair"].map((condition) => (
                      <TouchableOpacity
                        key={condition}
                        activeOpacity={0.8}
                        style={[
                          styles.selectorOption,
                          values.vehicleCondition === condition && styles.selectedOption,
                        ]}
                        onPress={() => {
                          setFieldValue("vehicleCondition", condition);
                          setFieldTouched("vehicleCondition", true, false);
                        }}
                      >
                        <Text
                          style={[
                            styles.selectorText,
                            values.vehicleCondition === condition && styles.selectedSelectorText,
                          ]}
                        >
                          {condition}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {touched.vehicleCondition && errors.vehicleCondition && (
                    <Text style={styles.errorText}>{errors.vehicleCondition}</Text>
                  )}

                  {/* License PDF Picker */}
                  <Text style={styles.label}>Driving License (PDF only)</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.uploadBtn,
                      errors.licenseUri && touched.licenseUri && styles.uploadBtnError,
                    ]}
                    onPress={() => handleDocumentPick(setFieldValue, setFieldTouched)}
                  >
                    <Ionicons name="document-attach-outline" size={FontSize.lg} color={Colors.text} />
                    <Text style={styles.uploadBtnText}>
                      {values.licenseName ? values.licenseName : "Upload License PDF"}
                    </Text>
                  </TouchableOpacity>
                  {touched.licenseUri && errors.licenseUri && (
                    <Text style={styles.errorText}>{errors.licenseUri}</Text>
                  )}

                  <View style={styles.buttonContainer}>
                    <Button
                      title="Register Partner"
                      onPress={handleSubmit}
                      variant="dark"
                      style={styles.blackBtn}
                    />
                  </View>
                </View>
              )}

              {/* Login Link */}
              <View style={styles.footerContainer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.loginLink}>Sign In</Text>
                </TouchableOpacity>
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
  label: {
    fontSize: FontSize.sm,
    color: Colors.text,
    marginBottom: hp(0.8),
    marginTop: hp(1.5),
    fontWeight: "600",
  },
  selectorContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: hp(1.5),
    gap: wp(3),
  },
  selectorOption: {
    flex: 1,
    height: hp(5.5),
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: wp(1.5),
    backgroundColor: Colors.surface,
  },
  selectedOption: {
    backgroundColor: Colors.black,
    borderColor: Colors.black,
  },
  selectorText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: "600",
  },
  selectedSelectorText: {
    color: Colors.white,
  },
  uploadBtn: {
    height: hp(6.5),
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: "dashed",
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp(2),
    marginBottom: hp(2),
  },
  uploadBtnError: {
    borderColor: Colors.error,
  },
  uploadBtnText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: "600",
  },
  buttonContainer: {
    marginTop: hp(3),
  },
  blackBtn: {
    backgroundColor: Colors.black,
    borderRadius: Radius.xl,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: hp(4),
  },
  footerText: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
  loginLink: {
    fontSize: FontSize.sm,
    color: Colors.black,
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    marginTop: hp(-1),
    marginBottom: hp(1.5),
  },
});
