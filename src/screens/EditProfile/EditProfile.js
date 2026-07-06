import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import CustomInput from "../../components/CustomInput";

// ── Mock current user data ───────────────────────────────────────────────────
const INITIAL_DATA = {
    fullName: "Amir Khan",
    email: "amir@example.com",
    phone: "+92 300 1234567",
    city: "Mumbai",
    bio: "Love travelling 🚗",
};

export default function EditProfileScreen({ navigation }) {
    const insets = useSafeAreaInsets();

    const [fullName, setFullName] = useState(INITIAL_DATA.fullName);
    const [email, setEmail] = useState(INITIAL_DATA.email);
    const [phone, setPhone] = useState(INITIAL_DATA.phone);
    const [city, setCity] = useState(INITIAL_DATA.city);
    const [bio, setBio] = useState(INITIAL_DATA.bio);
    const [isSaving, setIsSaving] = useState(false);

    // Field-level errors
    const [errors, setErrors] = useState({});

    const validate = () => {
        const newErrors = {};
        if (!fullName.trim()) newErrors.fullName = "Full name is required";
        if (!email.trim()) newErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Invalid email address";
        if (!phone.trim()) newErrors.phone = "Phone number is required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = () => {
        if (!validate()) return;
        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            Alert.alert(
                "Profile Updated!",
                "Your profile has been saved successfully.",
                [{ text: "OK", onPress: () => navigation?.goBack() }]
            );
        }, 1200);
    };

    const handleChangePicture = () => {
        Alert.alert(
            "Change Picture",
            "Choose an option",
            [
                { text: "Camera", onPress: () => console.log("Open Camera") },
                { text: "Gallery", onPress: () => console.log("Open Gallery") },
                { text: "Cancel", style: "cancel" },
            ]
        );
    };

    const hasChanges =
        fullName !== INITIAL_DATA.fullName ||
        email !== INITIAL_DATA.email ||
        phone !== INITIAL_DATA.phone ||
        city !== INITIAL_DATA.city ||
        bio !== INITIAL_DATA.bio;

    return (
        <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <View style={[styles.container, { paddingTop: insets.top }]}>

                {/* ── Header ──────────────────────────────────────── */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation?.goBack()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Edit Profile</Text>
                    {/* Save text button top right */}
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={!hasChanges || isSaving}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.saveTextBtn,
                                (!hasChanges || isSaving) && styles.saveTextBtnDisabled,
                            ]}
                        >
                            {isSaving ? "Saving..." : "Save"}
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[
                        styles.scrollContent,
                        { paddingBottom: insets.bottom + hp(4) },
                    ]}
                >
                    {/* ── Profile Picture ──────────────────────────── */}
                    <View style={styles.avatarSection}>
                        <View style={styles.avatarWrap}>
                            <Image source={Images.profilePic} style={styles.avatar} />
                            <TouchableOpacity
                                style={styles.cameraBtn}
                                onPress={handleChangePicture}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="camera" size={wp(4.5)} color={Colors.white} />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity onPress={handleChangePicture} activeOpacity={0.7}>
                            <Text style={styles.changePicText}>Change Profile Photo</Text>
                        </TouchableOpacity>
                    </View>

                    {/* ── Personal Info Section ────────────────────── */}
                    <SectionLabel title="Personal Information" icon="person-outline" />

                    <View style={styles.card}>
                        <CustomInput
                            label="Full Name"
                            placeholder="Enter your full name"
                            value={fullName}
                            onChangeText={(t) => {
                                setFullName(t);
                                if (errors.fullName) setErrors((e) => ({ ...e, fullName: null }));
                            }}
                            iconName="person-outline"
                            error={errors.fullName}
                        />

                        <CustomInput
                            label="Email Address"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={(t) => {
                                setEmail(t);
                                if (errors.email) setErrors((e) => ({ ...e, email: null }));
                            }}
                            iconName="mail-outline"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                        />

                        <CustomInput
                            label="Phone Number"
                            placeholder="Enter phone number"
                            value={phone}
                            onChangeText={(t) => {
                                setPhone(t);
                                if (errors.phone) setErrors((e) => ({ ...e, phone: null }));
                            }}
                            iconName="call-outline"
                            keyboardType="phone-pad"
                            error={errors.phone}
                        />

                        <CustomInput
                            label="City"
                            placeholder="Enter your city"
                            value={city}
                            onChangeText={setCity}
                            iconName="location-outline"
                        />
                    </View>

                    {/* ── Bio Section ───────────────────────────────── */}
                    <SectionLabel title="About You" icon="information-circle-outline" />

                    <View style={styles.card}>
                        <View style={styles.bioWrap}>
                            <Text style={styles.bioLabel}>Bio</Text>
                            <View style={styles.bioInputWrap}>
                                <Ionicons
                                    name="chatbubble-outline"
                                    size={wp(4.5)}
                                    color={Colors.textLight}
                                    style={styles.bioIcon}
                                />
                                <View style={styles.bioField}>
                                    <CustomInput
                                        placeholder="Tell us a little about yourself..."
                                        value={bio}
                                        onChangeText={setBio}
                                        multiline
                                    />
                                </View>
                            </View>
                            <Text style={styles.bioCount}>{bio.length}/100</Text>
                        </View>
                    </View>

                    {/* ── Security Section ─────────────────────────── */}
                    <SectionLabel title="Security" icon="shield-checkmark-outline" />

                    <View style={styles.card}>
                        <TouchableOpacity
                            style={styles.securityRow}
                            activeOpacity={0.75}
                            onPress={() => Alert.alert("Change Password", "Coming soon!")}
                        >
                            <View style={styles.securityLeft}>
                                <View style={styles.securityIconWrap}>
                                    <Ionicons name="lock-closed-outline" size={wp(5)} color={Colors.primary} />
                                </View>
                                <View>
                                    <Text style={styles.securityTitle}>Change Password</Text>
                                    <Text style={styles.securitySub}>Update your password</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={wp(4.5)} color={Colors.textLight} />
                        </TouchableOpacity>

                        <View style={styles.securityDivider} />

                        <TouchableOpacity
                            style={styles.securityRow}
                            activeOpacity={0.75}
                            onPress={() => Alert.alert("Two-Factor Auth", "Coming soon!")}
                        >
                            <View style={styles.securityLeft}>
                                <View style={[styles.securityIconWrap, { backgroundColor: "#E6F9EE" }]}>
                                    <Ionicons name="shield-checkmark-outline" size={wp(5)} color={Colors.success} />
                                </View>
                                <View>
                                    <Text style={styles.securityTitle}>Two-Factor Auth</Text>
                                    <Text style={styles.securitySub}>Add extra security</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={wp(4.5)} color={Colors.textLight} />
                        </TouchableOpacity>
                    </View>

                    {/* ── Danger Zone ───────────────────────────────── */}
                    <SectionLabel title="Danger Zone" icon="warning-outline" danger />

                    <View style={[styles.card, styles.dangerCard]}>
                        <TouchableOpacity
                            style={styles.securityRow}
                            activeOpacity={0.75}
                            onPress={() =>
                                Alert.alert(
                                    "Delete Account",
                                    "Are you sure? This cannot be undone.",
                                    [
                                        { text: "Cancel", style: "cancel" },
                                        { text: "Delete", style: "destructive" },
                                    ]
                                )
                            }
                        >
                            <View style={styles.securityLeft}>
                                <View style={[styles.securityIconWrap, { backgroundColor: "#FFE5E5" }]}>
                                    <Ionicons name="trash-outline" size={wp(5)} color={Colors.error} />
                                </View>
                                <View>
                                    <Text style={[styles.securityTitle, { color: Colors.error }]}>
                                        Delete Account
                                    </Text>
                                    <Text style={styles.securitySub}>Permanently remove account</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={wp(4.5)} color={Colors.error} />
                        </TouchableOpacity>
                    </View>

                    {/* ── Save Button ───────────────────────────────── */}
                    <TouchableOpacity
                        style={[
                            styles.saveBtn,
                            (!hasChanges || isSaving) && styles.saveBtnDisabled,
                        ]}
                        onPress={handleSave}
                        activeOpacity={0.85}
                        disabled={!hasChanges || isSaving}
                    >
                        {isSaving ? (
                            <View style={styles.savingRow}>
                                <Ionicons name="sync-outline" size={wp(5)} color={Colors.white} />
                                <Text style={styles.saveBtnText}>Saving...</Text>
                            </View>
                        ) : (
                            <View style={styles.savingRow}>
                                <Ionicons name="checkmark-circle" size={wp(5.5)} color={Colors.white} />
                                <Text style={styles.saveBtnText}>Save Changes</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

// ── Section Label ─────────────────────────────────────────────────────────────
function SectionLabel({ title, icon, danger }) {
    return (
        <View style={styles.sectionLabel}>
            <Ionicons
                name={icon}
                size={wp(4)}
                color={danger ? Colors.error : Colors.textLight}
            />
            <Text style={[styles.sectionLabelText, danger && { color: Colors.error }]}>
                {title}
            </Text>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: {
        flex: 1,
        backgroundColor: "#F4F5FC",
    },

    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        backgroundColor: "#F4F5FC",
    },
    backBtn: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: Colors.white,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    headerTitle: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    saveTextBtn: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.primary,
    },
    saveTextBtnDisabled: {
        color: Colors.textLight,
    },

    // Scroll
    scrollContent: {
        paddingHorizontal: wp(4),
        paddingTop: hp(1),
        gap: hp(1.5),
    },

    // Avatar
    avatarSection: {
        alignItems: "center",
        paddingVertical: hp(2),
        gap: hp(1),
    },
    avatarWrap: {
        position: "relative",
    },
    avatar: {
        width: wp(26),
        height: wp(26),
        borderRadius: Radius.round,
        borderWidth: 3,
        borderColor: Colors.primary,
    },
    cameraBtn: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: wp(9),
        height: wp(9),
        borderRadius: Radius.round,
        backgroundColor: Colors.primary,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2.5,
        borderColor: Colors.white,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    changePicText: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Section Label
    sectionLabel: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1.5),
        paddingHorizontal: wp(1),
    },
    sectionLabelText: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.textLight,
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },

    // Card
    card: {
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        paddingHorizontal: wp(4),
        paddingTop: hp(1.5),
        paddingBottom: hp(0.5),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    dangerCard: {
        borderWidth: 1.5,
        borderColor: "#FFE5E5",
    },

    // Bio
    bioWrap: { marginBottom: hp(1) },
    bioLabel: {
        fontSize: FontSize.sm,
        fontWeight: "600",
        color: Colors.text,
        marginBottom: hp(0.5),
    },
    bioInputWrap: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    bioIcon: { marginTop: hp(1.8), marginRight: wp(1) },
    bioField: { flex: 1 },
    bioCount: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        textAlign: "right",
        marginTop: hp(0.3),
    },

    // Security rows
    securityRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: hp(1.5),
    },
    securityLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    securityIconWrap: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.md,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },
    securityTitle: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.black,
    },
    securitySub: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.2),
    },
    securityDivider: {
        height: 1,
        backgroundColor: "#F4F5FC",
    },

    // Save Button
    saveBtn: {
        backgroundColor: Colors.black,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        alignItems: "center",
        marginTop: hp(1),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    saveBtnDisabled: {
        backgroundColor: Colors.border,
        shadowOpacity: 0,
        elevation: 0,
    },
    savingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
    },
    saveBtnText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },
});