import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import Button from "../../components/Button";
import { useDispatch, useSelector } from "react-redux";
import { verifyOtp } from "../../redux/actions/auth/authActions";

export default function VerifyOtpScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { loading, resetToken } = useSelector((state) => state.auth);

  // Email and mode come from ForgotPasswordScreen params
  const email = route?.params?.email || "";
  const mode = route?.params?.mode || ""; // "resetPassword" or ""

  const pin1Ref = useRef(null);
  const pin2Ref = useRef(null);
  const pin3Ref = useRef(null);
  const pin4Ref = useRef(null);

  const [pin1, setPin1] = useState("");
  const [pin2, setPin2] = useState("");
  const [pin3, setPin3] = useState("");
  const [pin4, setPin4] = useState("");

  const handleContinue = () => {
    const otp = `${pin1}${pin2}${pin3}${pin4}`;

    if (otp.length < 4) {
      Alert.alert("Error", "Please enter the complete 4-digit OTP.");
      return;
    }

    if (mode === "resetPassword" && email) {
      // Call verify OTP API
      dispatch(verifyOtp({ email, otp }))
        .unwrap()
        .then((res) => {
          // resetToken is now stored in Redux; pass it also as param for safety
          navigation.navigate("ChangePassword", {
            resetToken: res.resetToken,
          });
        })
        .catch((err) => {
          Alert.alert("Invalid OTP", err || "OTP verification failed. Please try again.");
        });
    } else {
      // Non-password-reset flow (e.g., signup verification) — keep old behavior
      navigation.navigate("ChangePassword");
    }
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
          <Ionicons name="chevron-back" size={FontSize.lg} color={Colors.text} />
        </TouchableOpacity>

        {/* Main Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.title}>{"Enter The OTP,\nThat We Sent You!!"}</Text>

          {/* Email / Destination */}
          <View style={styles.destinationContainer}>
            <Text style={styles.destinationText}>{email || "your email"}</Text>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.editIconBtn}>
              <Ionicons name="pencil" size={FontSize.sm} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* OTP Boxes */}
          <View style={styles.otpInputContainer}>
            <TextInput
              ref={pin1Ref}
              style={styles.otpBox}
              keyboardType="number-pad"
              maxLength={1}
              value={pin1}
              onChangeText={(text) => {
                setPin1(text);
                if (text.length > 0) pin2Ref.current?.focus();
              }}
            />
            <TextInput
              ref={pin2Ref}
              style={styles.otpBox}
              keyboardType="number-pad"
              maxLength={1}
              value={pin2}
              onChangeText={(text) => {
                setPin2(text);
                if (text.length > 0) pin3Ref.current?.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace" && !pin2) pin1Ref.current?.focus();
              }}
            />
            <TextInput
              ref={pin3Ref}
              style={styles.otpBox}
              keyboardType="number-pad"
              maxLength={1}
              value={pin3}
              onChangeText={(text) => {
                setPin3(text);
                if (text.length > 0) pin4Ref.current?.focus();
              }}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace" && !pin3) pin2Ref.current?.focus();
              }}
            />
            <TextInput
              ref={pin4Ref}
              style={styles.otpBox}
              keyboardType="number-pad"
              maxLength={1}
              value={pin4}
              onChangeText={setPin4}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === "Backspace" && !pin4) pin3Ref.current?.focus();
              }}
            />
          </View>
        </View>

        {/* Continue Button */}
        <View style={styles.buttonContainer}>
          <Button
            title="Verify OTP"
            onPress={handleContinue}
            variant="dark"
            loading={loading}
            style={styles.continueBtn}
          />
        </View>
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
    marginBottom: hp(4),
    padding: wp(1),
  },
  contentContainer: {
    flex: 1,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "bold",
    color: Colors.text,
    lineHeight: hp(4.2),
    marginBottom: hp(1.5),
  },
  destinationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(5),
  },
  destinationText: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: "500",
  },
  editIconBtn: {
    marginLeft: wp(2),
    padding: wp(1),
  },
  otpInputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: wp(2),
    marginBottom: hp(4),
  },
  otpBox: {
    width: wp(16),
    height: wp(16),
    borderRadius: Radius.md,
    backgroundColor: "#F0F1FA",
    fontSize: FontSize.xl,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
  },
  buttonContainer: {
    marginTop: hp(4),
    alignItems: "center",
  },
  continueBtn: {
    backgroundColor: Colors.black,
    height: hp(6.5),
    borderRadius: Radius.xl,
    width: wp(80),
  },
});
