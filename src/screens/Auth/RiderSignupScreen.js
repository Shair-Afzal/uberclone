import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import * as DocumentPicker from "expo-document-picker";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import CustomInput from "../../components/CustomInput";
import Button from "../../components/Button";
import { riderSignupStep1Schema, riderSignupStep2Schema } from "../../utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, createDriver, addvechile } from "../../redux/actions/auth/authActions";

export default function RiderSignupScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);

  // Track which sub-step of API calls we are on (for loading UI)
  // "idle" | "registering" | "adding_vehicle" | "creating_driver" | "done"
  const [apiStep, setApiStep] = useState("idle");

  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  // ── Step 1 validation → go to step 2 ──────────────────────────────────────
  const handleNextStep = (validateForm, setTouched) => {
    validateForm().then((errors) => {
      setTouched({
        fullName: true,
        email: true,
        phone: true,
        password: true,
      });
      if (!errors.fullName && !errors.email && !errors.phone && !errors.password) {
        setStep(2);
      }
    });
  };

  // ── Document Picker ────────────────────────────────────────────────────────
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
      console.log("Document pick error:", error);
    }
  };

  // ── Main Submit → 3 API calls in order ────────────────────────────────────
  const handleRiderSubmit = async (values) => {
    try {
      // ── API CALL 1: Register User as driver ────────────────────────────
      setApiStep("registering");
      const registerRes = await dispatch(
        registerUser({
          fullName: values.fullName,
          email: values.email.trim(),
          phone: values.phone.trim(),
          password: values.password,
          role: "driver",
        })
      ).unwrap();

      // Extract userId from register response
      const userId = registerRes?.user?._id || registerRes?._id || registerRes?.user?.id;
      if (!userId) {
        Alert.alert("Error", "Could not get user ID from registration.");
        setApiStep("idle");
        return;
      }
      console.log("✅ Step 1 done — userId:", userId);

      // ── API CALL 2: Add Vehicle ────────────────────────────────────────
      setApiStep("adding_vehicle");
      const vehicleRes = await dispatch(
        addvechile({
          driverId: userId,           // userId used as driverId here
          vehicleType: values.vehicleType,
          company: values.vehicleCompany || "",
          model: values.vehicleModel,
          color: values.vehicleColor,
          plateNumber: values.vehicleNumber,
          year: values.vehicleYear || new Date().getFullYear().toString(),
        })
      ).unwrap();

      // Extract vehicleId from vehicle response
      const vehicleId = vehicleRes?._id || vehicleRes?.id || vehicleRes?.vehicle?._id;
      if (!vehicleId) {
        Alert.alert("Error", "Could not get vehicle ID.");
        setApiStep("idle");
        return;
      }
      console.log("✅ Step 2 done — vehicleId:", vehicleId);

      // ── API CALL 3: Create Driver ──────────────────────────────────────
      setApiStep("creating_driver");
      await dispatch(
        createDriver({
          licenseNumber: values.licenseNumber || values.licenseName || "N/A",
          vehicleId: vehicleId,
          userId: userId,
        })
      ).unwrap();

      console.log("✅ Step 3 done — Driver created!");
      setApiStep("done");

      // ── Success → Navigate to OTP or Login ────────────────────────────
      Alert.alert(
        "Registration Successful! 🎉",
        "Your rider partner account has been created. Please verify your email.",
        [
          {
            text: "Continue",
            onPress: () =>
              navigation.navigate("Login"),
          },
        ]
      );
    } catch (err) {
      console.log("❌ Registration error:", err);
      setApiStep("idle");
      Alert.alert(
        "Registration Failed",
        typeof err === "string" ? err : err?.message || "Something went wrong. Please try again."
      );
    }
  };

  // ── Loading label based on which API is running ────────────────────────────
  const getLoadingLabel = () => {
    switch (apiStep) {
      case "registering":      return "Creating your account...";
      case "adding_vehicle":   return "Adding vehicle details...";
      case "creating_driver":  return "Setting up driver profile...";
      default:                 return "Please wait...";
    }
  };

  const isSubmitting = ["registering", "adding_vehicle", "creating_driver"].includes(apiStep);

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
        {/* ── Back Button ───────────────────────────────────────────────────── */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step === 2) setStep(1);
            else navigation.goBack();
          }}
        >
          <Ionicons name="chevron-back" size={FontSize.xl} color={Colors.text} />
        </TouchableOpacity>

        {/* ── Header ────────────────────────────────────────────────────────── */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Rider Partner SignUp</Text>
          <Text style={styles.subtitle}>
            {step === 1
              ? "Step 1 of 2: Personal Details"
              : "Step 2 of 2: Vehicle & License Details"}
          </Text>

          {/* Step Progress Bar */}
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: step === 1 ? "50%" : "100%" }]} />
          </View>
        </View>

        {/* ── API Loading Overlay ────────────────────────────────────────────── */}
        {isSubmitting && (
          <View style={styles.loadingBanner}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.loadingBannerText}>{getLoadingLabel()}</Text>
          </View>
        )}

        {/* ── Formik ────────────────────────────────────────────────────────── */}
        <Formik
          initialValues={{
            fullName: "",
            email: "",
            phone: "",
            password: "",
            vehicleType: "",
            vehicleCompany: "",
            vehicleModel: "",
            vehicleNumber: "",
            vehicleColor: "",
            vehicleYear: "",
            vehicleCondition: "",
            licenseNumber: "",
            licenseUri: "",
            licenseName: "",
          }}
          validationSchema={step === 1 ? riderSignupStep1Schema : riderSignupStep2Schema}
          onSubmit={handleRiderSubmit}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            validateForm,
            setTouched,
            setFieldValue,
            setFieldTouched,
          }) => (
            <View style={styles.formContainer}>
              {/* ════════════════════════════════════════════════════════════
                  STEP 1 — Personal Details
              ════════════════════════════════════════════════════════════ */}
              {step === 1 && (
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

                  <View style={styles.buttonContainer}>
                    <Button
                      title="Continue"
                      onPress={() => handleNextStep(validateForm, setTouched)}
                      variant="dark"
                      style={styles.blackBtn}
                    />
                  </View>
                </View>
              )}

              {/* ════════════════════════════════════════════════════════════
                  STEP 2 — Vehicle & License Details
              ════════════════════════════════════════════════════════════ */}
              {step === 2 && (
                <View>

                  {/* Vehicle Type */}
                  <Text style={styles.label}>Vehicle Type</Text>
                  <View style={styles.selectorContainer}>
                    {[
                      { label: "Bike", icon: "bicycle" },
                      { label: "Car",  icon: "car" },
                    ].map(({ label, icon }) => (
                      <TouchableOpacity
                        key={label}
                        activeOpacity={0.8}
                        style={[
                          styles.selectorOption,
                          values.vehicleType === label && styles.selectedOption,
                        ]}
                        onPress={() => {
                          setFieldValue("vehicleType", label);
                          setFieldTouched("vehicleType", true, false);
                        }}
                      >
                        <Ionicons
                          name={icon}
                          size={FontSize.lg}
                          color={values.vehicleType === label ? Colors.white : Colors.text}
                        />
                        <Text
                          style={[
                            styles.selectorText,
                            values.vehicleType === label && styles.selectedSelectorText,
                          ]}
                        >
                          {label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {touched.vehicleType && errors.vehicleType && (
                    <Text style={styles.errorText}>{errors.vehicleType}</Text>
                  )}

                  {/* Vehicle Details */}
                  <CustomInput
                    label="Vehicle Company"
                    placeholder="e.g. Honda, Toyota, Suzuki"
                    value={values.vehicleCompany}
                    onChangeText={handleChange("vehicleCompany")}
                    onBlur={handleBlur("vehicleCompany")}
                    iconName="business-outline"
                    error={touched.vehicleCompany && errors.vehicleCompany}
                  />

                  <CustomInput
                    label="Vehicle Model"
                    placeholder="e.g. Civic, CD 70, Alto"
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

                  <CustomInput
                    label="Vehicle Year"
                    placeholder="e.g. 2020"
                    value={values.vehicleYear}
                    onChangeText={handleChange("vehicleYear")}
                    onBlur={handleBlur("vehicleYear")}
                    iconName="calendar-outline"
                    keyboardType="number-pad"
                    error={touched.vehicleYear && errors.vehicleYear}
                  />

                  {/* Vehicle Condition */}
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

                  {/* License Number */}
                  <CustomInput
                    label="License Number"
                    placeholder="e.g. DL-1234567890"
                    value={values.licenseNumber}
                    onChangeText={handleChange("licenseNumber")}
                    onBlur={handleBlur("licenseNumber")}
                    iconName="card-outline"
                    error={touched.licenseNumber && errors.licenseNumber}
                    autoCapitalize="characters"
                  />

                  {/* License PDF Upload */}
                  <Text style={styles.label}>Driving License (PDF only)</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.uploadBtn,
                      errors.licenseUri && touched.licenseUri && styles.uploadBtnError,
                      values.licenseName && styles.uploadBtnSuccess,
                    ]}
                    onPress={() => handleDocumentPick(setFieldValue, setFieldTouched)}
                  >
                    <Ionicons
                      name={values.licenseName ? "document-text" : "document-attach-outline"}
                      size={FontSize.lg}
                      color={values.licenseName ? Colors.success : Colors.text}
                    />
                    <Text
                      style={[
                        styles.uploadBtnText,
                        values.licenseName && { color: Colors.success },
                      ]}
                      numberOfLines={1}
                    >
                      {values.licenseName || "Upload License PDF"}
                    </Text>
                    {values.licenseName && (
                      <Ionicons name="checkmark-circle" size={wp(5)} color={Colors.success} />
                    )}
                  </TouchableOpacity>
                  {touched.licenseUri && errors.licenseUri && (
                    <Text style={styles.errorText}>{errors.licenseUri}</Text>
                  )}

                  {/* Submit Button */}
                  <View style={styles.buttonContainer}>
                    {isSubmitting ? (
                      // Loading state with step indicator
                      <View style={styles.loadingBtn}>
                        <ActivityIndicator size="small" color={Colors.white} />
                        <Text style={styles.loadingBtnText}>{getLoadingLabel()}</Text>
                      </View>
                    ) : (
                      <Button
                        title="Register as Partner"
                        onPress={handleSubmit}
                        variant="dark"
                        style={styles.blackBtn}
                      />
                    )}
                  </View>

                  {/* API Steps indicator */}
                  {isSubmitting && (
                    <View style={styles.apiStepsRow}>
                      <ApiStepDot
                        label="Account"
                        done={["adding_vehicle", "creating_driver", "done"].includes(apiStep)}
                        active={apiStep === "registering"}
                      />
                      <View style={styles.apiStepLine} />
                      <ApiStepDot
                        label="Vehicle"
                        done={["creating_driver", "done"].includes(apiStep)}
                        active={apiStep === "adding_vehicle"}
                      />
                      <View style={styles.apiStepLine} />
                      <ApiStepDot
                        label="Driver"
                        done={apiStep === "done"}
                        active={apiStep === "creating_driver"}
                      />
                    </View>
                  )}
                </View>
              )}

              {/* ── Footer Login Link ──────────────────────────────────────── */}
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

// ── API Step Dot Component ────────────────────────────────────────────────────
function ApiStepDot({ label, done, active }) {
  return (
    <View style={styles.apiStepDotWrap}>
      <View
        style={[
          styles.apiStepDot,
          done && styles.apiStepDotDone,
          active && styles.apiStepDotActive,
        ]}
      >
        {done ? (
          <Ionicons name="checkmark" size={wp(3)} color={Colors.white} />
        ) : active ? (
          <ActivityIndicator size="small" color={Colors.white} />
        ) : (
          <View style={styles.apiStepDotInner} />
        )}
      </View>
      <Text style={[styles.apiStepLabel, (done || active) && styles.apiStepLabelActive]}>
        {label}
      </Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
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
    marginBottom: hp(1.5),
  },

  // Progress Bar
  progressBarBg: {
    width: "100%",
    height: hp(0.7),
    backgroundColor: Colors.border,
    borderRadius: Radius.round,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: Radius.round,
  },

  // Loading Banner
  loadingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    backgroundColor: "#EEF0FF",
    borderRadius: Radius.lg,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.2),
    marginBottom: hp(2),
    borderWidth: 1,
    borderColor: Colors.primary + "30",
  },
  loadingBannerText: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.primary,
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

  // Selector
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

  // Upload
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
    paddingHorizontal: wp(3),
  },
  uploadBtnError: {
    borderColor: Colors.error,
  },
  uploadBtnSuccess: {
    borderColor: Colors.success,
    borderStyle: "solid",
    backgroundColor: "#E6F9EE",
  },
  uploadBtnText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: "600",
    flex: 1,
  },

  // Buttons
  buttonContainer: {
    marginTop: hp(3),
    marginBottom: hp(1),
  },
  blackBtn: {
    backgroundColor: Colors.black,
    borderRadius: Radius.xl,
  },
  loadingBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp(2),
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    paddingVertical: hp(1.8),
  },
  loadingBtnText: {
    fontSize: FontSize.md,
    fontWeight: "800",
    color: Colors.white,
  },

  // API Steps indicator
  apiStepsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: hp(2),
    marginBottom: hp(1),
  },
  apiStepDotWrap: {
    alignItems: "center",
    gap: hp(0.5),
  },
  apiStepDot: {
    width: wp(8),
    height: wp(8),
    borderRadius: Radius.round,
    backgroundColor: Colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  apiStepDotActive: {
    backgroundColor: Colors.primary,
  },
  apiStepDotDone: {
    backgroundColor: Colors.success,
  },
  apiStepDotInner: {
    width: wp(3),
    height: wp(3),
    borderRadius: Radius.round,
    backgroundColor: Colors.white,
  },
  apiStepLabel: {
    fontSize: hp(1.3),
    fontWeight: "600",
    color: Colors.textLight,
  },
  apiStepLabelActive: {
    color: Colors.black,
    fontWeight: "800",
  },
  apiStepLine: {
    width: wp(10),
    height: 2,
    backgroundColor: Colors.border,
    marginBottom: hp(2.2),
    marginHorizontal: wp(1),
  },

  // Footer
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