import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Switch,
    Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";

// ── Mock user data (signup se aaya hua) ─────────────────────────────────────
const USER = {
    fullName: "Amir Khan",
    emailOrPhone: "amir@example.com",
    memberSince: "July 2026",
    totalRides: 24,
    totalSpent: "MXN 2,640",
    rating: 4.8,
};

// ── Menu sections ────────────────────────────────────────────────────────────
const MENU_SECTIONS = [
    {
        title: "Account",
        items: [
            { id: "edit", label: "Edit Profile", icon: "person-outline", arrow: true },
            { id: "payment", label: "Payment Methods", icon: "card-outline", arrow: true },
            { id: "history", label: "Ride History", icon: "time-outline", arrow: true },
            { id: "addresses", label: "Saved Addresses", icon: "location-outline", arrow: true },
        ],
    },
    {
        title: "Preferences",
        items: [
            { id: "notifications", label: "Notifications", icon: "notifications-outline", toggle: true },
            { id: "location", label: "Location Access", icon: "navigate-outline", toggle: true },
            { id: "language", label: "Language", icon: "language-outline", value: "English", arrow: true },
        ],
    },
    {
        title: "Support",
        items: [
            { id: "help", label: "Help Center", icon: "help-circle-outline", arrow: true },
            { id: "terms", label: "Terms & Privacy", icon: "shield-checkmark-outline", arrow: true },
            { id: "about", label: "About Caber", icon: "information-circle-outline", arrow: true },
        ],
    },
];

export default function ProfileScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [notifications, setNotifications] = useState(true);
    const [locationAccess, setLocationAccess] = useState(true);

    const getToggleValue = (id) => {
        if (id === "notifications") return notifications;
        if (id === "location") return locationAccess;
        return false;
    };

    const handleToggle = (id, val) => {
        if (id === "notifications") setNotifications(val);
        if (id === "location") setLocationAccess(val);
    };

    const handleMenuPress = (id) => {
        if (id === "history") {
            // navigation.navigate("RideHistory");
            Alert.alert("Ride History", "Coming soon!");
        } else if (id === "edit") {
            Alert.alert("Edit Profile", "Coming soon!");
        } else {
            Alert.alert(id, "Coming soon!");
        }
    };

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: () => console.log("Logged out"),
                },
            ]
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + hp(10) }}
            >
                {/* ── Header ──────────────────────────────────────── */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Profile</Text>
                    <TouchableOpacity style={styles.settingsBtn}>
                        <Ionicons name="settings-outline" size={wp(5.5)} color={Colors.black} />
                    </TouchableOpacity>
                </View>

                {/* ── Profile Card ─────────────────────────────────── */}
                <View style={styles.profileCard}>
                    {/* Avatar */}
                    <View style={styles.avatarWrap}>
                        <Image source={Images.profilePic} style={styles.avatar} />
                        <TouchableOpacity style={styles.avatarEditBtn}>
                            <Ionicons name="camera" size={wp(3.5)} color={Colors.white} />
                        </TouchableOpacity>
                    </View>

                    {/* Name & email */}
                    <Text style={styles.userName}>{USER.fullName}</Text>
                    <Text style={styles.userContact}>{USER.emailOrPhone}</Text>

                    {/* Member badge */}
                    <View style={styles.memberBadge}>
                        <Ionicons name="ribbon-outline" size={wp(3.5)} color={Colors.primary} />
                        <Text style={styles.memberText}>Member since {USER.memberSince}</Text>
                    </View>

                    {/* Stats row */}
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{USER.totalRides}</Text>
                            <Text style={styles.statLabel}>Total Rides</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{USER.totalSpent}</Text>
                            <Text style={styles.statLabel}>Total Spent</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={styles.ratingWrap}>
                                <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                                <Text style={styles.statValue}>{USER.rating}</Text>
                            </View>
                            <Text style={styles.statLabel}>Rating</Text>
                        </View>
                    </View>
                </View>

                {/* ── Ride Partner Banner ──────────────────────────── */}
                <TouchableOpacity style={styles.partnerBanner} activeOpacity={0.85}>
                    <View style={styles.partnerLeft}>
                        <View style={styles.partnerIconWrap}>
                            <Ionicons name="car-sport" size={wp(6)} color={Colors.white} />
                        </View>
                        <View>
                            <Text style={styles.partnerTitle}>Become a Driver</Text>
                            <Text style={styles.partnerSub}>Earn money driving with Caber</Text>
                        </View>
                    </View>
                    <Ionicons name="chevron-forward" size={wp(5)} color={Colors.white} />
                </TouchableOpacity>

                {/* ── Menu Sections ────────────────────────────────── */}
                {MENU_SECTIONS.map((section) => (
                    <View key={section.title} style={styles.menuSection}>
                        <Text style={styles.menuSectionTitle}>{section.title}</Text>
                        <View style={styles.menuCard}>
                            {section.items.map((item, idx) => (
                                <React.Fragment key={item.id}>
                                    <TouchableOpacity
                                        style={styles.menuItem}
                                        activeOpacity={item.toggle ? 1 : 0.7}
                                        onPress={() => !item.toggle && handleMenuPress(item.id)}
                                    >
                                        {/* Left icon */}
                                        <View style={styles.menuIconWrap}>
                                            <Ionicons
                                                name={item.icon}
                                                size={wp(5)}
                                                color={Colors.primary}
                                            />
                                        </View>

                                        {/* Label */}
                                        <Text style={styles.menuLabel}>{item.label}</Text>

                                        {/* Right side */}
                                        <View style={styles.menuRight}>
                                            {item.value && (
                                                <Text style={styles.menuValue}>{item.value}</Text>
                                            )}
                                            {item.toggle ? (
                                                <Switch
                                                    value={getToggleValue(item.id)}
                                                    onValueChange={(val) => handleToggle(item.id, val)}
                                                    trackColor={{
                                                        false: Colors.border,
                                                        true: Colors.primary,
                                                    }}
                                                    thumbColor={Colors.white}
                                                    style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
                                                />
                                            ) : (
                                                <Ionicons
                                                    name="chevron-forward"
                                                    size={wp(4.5)}
                                                    color={Colors.textLight}
                                                />
                                            )}
                                        </View>
                                    </TouchableOpacity>

                                    {/* Divider between items */}
                                    {idx < section.items.length - 1 && (
                                        <View style={styles.itemDivider} />
                                    )}
                                </React.Fragment>
                            ))}
                        </View>
                    </View>
                ))}

                {/* ── Logout Button ────────────────────────────────── */}
                <TouchableOpacity
                    style={styles.logoutBtn}
                    activeOpacity={0.8}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={wp(5)} color={Colors.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                {/* App version */}
                <Text style={styles.versionText}>Caber v1.0.0</Text>
            </ScrollView>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F4F5FC",
    },

    // Header
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: wp(5),
        paddingVertical: hp(2),
        backgroundColor: "#F4F5FC",
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
        letterSpacing: 0.3,
    },
    settingsBtn: {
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

    // Profile Card
    profileCard: {
        marginHorizontal: wp(4),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(5),
        alignItems: "center",
        marginBottom: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 4,
    },
    avatarWrap: {
        position: "relative",
        marginBottom: hp(1.5),
    },
    avatar: {
        width: wp(22),
        height: wp(22),
        borderRadius: Radius.round,
        borderWidth: 3,
        borderColor: Colors.primary,
    },
    avatarEditBtn: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: wp(7),
        height: wp(7),
        borderRadius: Radius.round,
        backgroundColor: Colors.primary,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: Colors.white,
    },
    userName: {
        fontSize: FontSize.lg,
        fontWeight: "900",
        color: Colors.black,
        marginBottom: hp(0.4),
    },
    userContact: {
        fontSize: FontSize.sm,
        color: Colors.textLight,
        fontWeight: "500",
        marginBottom: hp(1),
    },
    memberBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1.5),
        backgroundColor: "#EEF0FF",
        paddingHorizontal: wp(3),
        paddingVertical: hp(0.5),
        borderRadius: Radius.round,
        marginBottom: hp(2),
    },
    memberText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Stats
    statsRow: {
        flexDirection: "row",
        width: "100%",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        paddingVertical: hp(1.8),
    },
    statItem: {
        flex: 1,
        alignItems: "center",
    },
    statValue: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    statLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.3),
    },
    statDivider: {
        width: 1,
        backgroundColor: Colors.border,
        marginVertical: hp(0.5),
    },
    ratingWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
    },

    // Partner Banner
    partnerBanner: {
        marginHorizontal: wp(4),
        marginBottom: hp(2),
        backgroundColor: Colors.primary,
        borderRadius: Radius.xl,
        padding: wp(4.5),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 8,
    },
    partnerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    partnerIconWrap: {
        width: wp(12),
        height: wp(12),
        borderRadius: Radius.round,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
    },
    partnerTitle: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },
    partnerSub: {
        fontSize: FontSize.xs,
        color: "rgba(255,255,255,0.75)",
        fontWeight: "500",
        marginTop: hp(0.2),
    },

    // Menu
    menuSection: {
        marginHorizontal: wp(4),
        marginBottom: hp(2),
    },
    menuSectionTitle: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.textLight,
        letterSpacing: 1,
        textTransform: "uppercase",
        marginBottom: hp(1),
        marginLeft: wp(1),
    },
    menuCard: {
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        overflow: "hidden",
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: hp(1.8),
        paddingHorizontal: wp(4),
    },
    menuIconWrap: {
        width: wp(9),
        height: wp(9),
        borderRadius: Radius.md,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: wp(3),
    },
    menuLabel: {
        flex: 1,
        fontSize: FontSize.sm,
        fontWeight: "600",
        color: Colors.black,
    },
    menuRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
    },
    menuValue: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    itemDivider: {
        height: 1,
        backgroundColor: "#F4F5FC",
        marginLeft: wp(4) + wp(9) + wp(3),
    },

    // Logout
    logoutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        marginHorizontal: wp(4),
        marginBottom: hp(1.5),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        borderWidth: 1.5,
        borderColor: "#FFE5E5",
        shadowColor: Colors.error,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    logoutText: {
        fontSize: FontSize.md,
        fontWeight: "700",
        color: Colors.error,
    },

    // Version
    versionText: {
        textAlign: "center",
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginBottom: hp(1),
    },
});