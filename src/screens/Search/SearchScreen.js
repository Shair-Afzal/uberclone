import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";

// ─── Static recent & suggested places ────────────────────────────────────────
const RECENT_PLACES = [
    {
        id: "r1",
        name: "Gate Way of India",
        address: "Apollo Bandar, Colaba, Mumbai",
        icon: "time-outline",
    },
    {
        id: "r2",
        name: "Chhatrapati Shivaji Terminus",
        address: "CST Area, Fort, Mumbai",
        icon: "time-outline",
    },
    {
        id: "r3",
        name: "Bandra Kurla Complex",
        address: "BKC, Bandra East, Mumbai",
        icon: "time-outline",
    },
];

const SUGGESTED_PLACES = [
    {
        id: "s1",
        name: "Mumbai Airport T2",
        address: "Sahar, Andheri East, Mumbai",
        icon: "airplane-outline",
        tag: "Airport",
    },
    {
        id: "s2",
        name: "Juhu Beach",
        address: "Juhu, Mumbai, Maharashtra",
        icon: "partly-sunny-outline",
        tag: "Popular",
    },
    {
        id: "s3",
        name: "Dharavi",
        address: "Dharavi, Sion, Mumbai",
        icon: "location-outline",
        tag: null,
    },
    {
        id: "s4",
        name: "Powai Lake",
        address: "Powai, Mumbai, Maharashtra",
        icon: "water-outline",
        tag: "Scenic",
    },
];

export default function SearchScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [pickupText, setPickupText] = useState("Bhimnagar, Mumbai");
    const [destinationText, setDestinationText] = useState("");
    const [activeField, setActiveField] = useState("destination"); // "pickup" | "destination"
    const destinationRef = useRef(null);

    // Filter suggestions based on active input text
    const activeText = activeField === "pickup" ? pickupText : destinationText;
    const filteredRecent = RECENT_PLACES.filter(
        (p) =>
            activeText.length === 0 ||
            p.name.toLowerCase().includes(activeText.toLowerCase())
    );
    const filteredSuggested = SUGGESTED_PLACES.filter(
        (p) =>
            activeText.length === 0 ||
            p.name.toLowerCase().includes(activeText.toLowerCase())
    );

    const handleSelectPlace = (place) => {
        if (activeField === "pickup") {
            setPickupText(place.name);
            setActiveField("destination");
            setTimeout(() => destinationRef.current?.focus(), 100);
        } else {
            setDestinationText(place.name);
        }
    };

    const canConfirm = pickupText.trim().length > 0 && destinationText.trim().length > 0;

    const handleConfirm = () => {
        // Navigate to RideTracking (to be built next)
        // navigation.navigate("RideTracking", { pickup: pickupText, destination: destinationText });
        navigation.navigate("Ride")
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

            {/* ── Header ─────────────────────────────────────────────── */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation?.goBack()}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Plan your ride</Text>
                <View style={styles.backBtn} />
            </View>

            {/* ── Route Input Card ───────────────────────────────────── */}
            <View style={styles.inputCard}>
                {/* Path line on left */}
                <View style={styles.pathColumn}>
                    <View style={[styles.dot, styles.dotBlue]} />
                    <View style={styles.pathLine} />
                    <View style={[styles.dot, styles.dotBlack]} />
                </View>

                {/* Input fields */}
                <View style={styles.inputsColumn}>
                    {/* Pickup */}
                    <TouchableOpacity
                        style={[
                            styles.inputBox,
                            activeField === "pickup" && styles.inputBoxActive,
                        ]}
                        activeOpacity={1}
                        onPress={() => setActiveField("pickup")}
                    >
                        <TextInput
                            style={styles.inputText}
                            value={pickupText}
                            onChangeText={setPickupText}
                            placeholder="Enter pickup location"
                            placeholderTextColor={Colors.textLight}
                            onFocus={() => setActiveField("pickup")}
                            returnKeyType="next"
                            onSubmitEditing={() => {
                                setActiveField("destination");
                                destinationRef.current?.focus();
                            }}
                        />
                        {pickupText.length > 0 && (
                            <TouchableOpacity onPress={() => setPickupText("")}>
                                <Ionicons name="close-circle" size={wp(4.5)} color={Colors.textLight} />
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.inputDivider} />

                    {/* Destination */}
                    <TouchableOpacity
                        style={[
                            styles.inputBox,
                            activeField === "destination" && styles.inputBoxActive,
                        ]}
                        activeOpacity={1}
                        onPress={() => {
                            setActiveField("destination");
                            destinationRef.current?.focus();
                        }}
                    >
                        <TextInput
                            ref={destinationRef}
                            style={styles.inputText}
                            value={destinationText}
                            onChangeText={setDestinationText}
                            placeholder="Where to?"
                            placeholderTextColor={Colors.textLight}
                            onFocus={() => setActiveField("destination")}
                            returnKeyType="done"
                            autoFocus
                        />
                        {destinationText.length > 0 && (
                            <TouchableOpacity onPress={() => setDestinationText("")}>
                                <Ionicons name="close-circle" size={wp(4.5)} color={Colors.textLight} />
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Swap button */}
                <TouchableOpacity
                    style={styles.swapBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                        const tmp = pickupText;
                        setPickupText(destinationText);
                        setDestinationText(tmp);
                    }}
                >
                    <Ionicons name="swap-vertical" size={wp(5)} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* ── Results List ───────────────────────────────────────── */}
            <ScrollView
                style={styles.resultsList}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Current location shortcut */}
                <TouchableOpacity
                    style={styles.currentLocationRow}
                    activeOpacity={0.75}
                    onPress={() => handleSelectPlace({ name: "Current Location" })}
                >
                    <View style={styles.currentLocationIcon}>
                        <Ionicons name="navigate" size={wp(4.5)} color={Colors.primary} />
                    </View>
                    <Text style={styles.currentLocationText}>Use current location</Text>
                    <Ionicons name="chevron-forward" size={wp(4)} color={Colors.textLight} />
                </TouchableOpacity>

                <View style={styles.sectionDivider} />

                {/* Recent */}
                {filteredRecent.length > 0 && (
                    <>
                        <Text style={styles.sectionLabel}>Recent</Text>
                        {filteredRecent.map((place, idx) => (
                            <PlaceRow
                                key={place.id}
                                place={place}
                                onPress={() => handleSelectPlace(place)}
                                isLast={idx === filteredRecent.length - 1}
                            />
                        ))}
                        <View style={styles.sectionDivider} />
                    </>
                )}

                {/* Suggested */}
                {filteredSuggested.length > 0 && (
                    <>
                        <Text style={styles.sectionLabel}>Suggested</Text>
                        {filteredSuggested.map((place, idx) => (
                            <PlaceRow
                                key={place.id}
                                place={place}
                                onPress={() => handleSelectPlace(place)}
                                isLast={idx === filteredSuggested.length - 1}
                                showTag
                            />
                        ))}
                    </>
                )}

                {/* Empty state */}
                {filteredRecent.length === 0 && filteredSuggested.length === 0 && (
                    <View style={styles.emptyState}>
                        <Ionicons name="search-outline" size={wp(12)} color={Colors.border} />
                        <Text style={styles.emptyTitle}>No places found</Text>
                        <Text style={styles.emptySubtitle}>
                            Try searching with a different name
                        </Text>
                    </View>
                )}

                <View style={{ height: hp(12) }} />
            </ScrollView>

            {/* ── Confirm Button ─────────────────────────────────────── */}
            {canConfirm && (
                <View style={[styles.confirmWrapper, { paddingBottom: insets.bottom + hp(2) }]}>
                    <TouchableOpacity
                        style={styles.confirmBtn}
                        activeOpacity={0.85}
                        onPress={handleConfirm}
                    >
                        <Ionicons name="car-sport" size={wp(5)} color={Colors.white} />
                        <Text style={styles.confirmBtnText}>Confirm Ride</Text>
                        <Ionicons name="arrow-forward" size={wp(5)} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

// ─── Place Row Component ──────────────────────────────────────────────────────
function PlaceRow({ place, onPress, isLast, showTag }) {
    return (
        <TouchableOpacity
            style={[styles.placeRow, isLast && styles.placeRowLast]}
            activeOpacity={0.7}
            onPress={onPress}
        >
            <View style={styles.placeIconWrap}>
                <Ionicons name={place.icon} size={wp(4.8)} color={Colors.primary} />
            </View>
            <View style={styles.placeInfo}>
                <View style={styles.placeNameRow}>
                    <Text style={styles.placeName} numberOfLines={1}>
                        {place.name}
                    </Text>
                    {showTag && place.tag && (
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{place.tag}</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.placeAddress} numberOfLines={1}>
                    {place.address}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={wp(4)} color={Colors.border} />
        </TouchableOpacity>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },

    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
    },
    backBtn: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#F4F5FC",
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.black,
        letterSpacing: 0.3,
    },

    // Input Card
    inputCard: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: wp(4),
        marginBottom: hp(1.5),
        backgroundColor: Colors.white,
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        borderColor: Colors.border,
        paddingHorizontal: wp(3),
        paddingVertical: hp(1),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 4,
    },
    pathColumn: {
        alignItems: "center",
        width: wp(5),
        height: hp(9),
        justifyContent: "space-between",
        marginRight: wp(3),
        paddingVertical: hp(0.8),
    },
    dot: {
        width: wp(2.8),
        height: wp(2.8),
        borderRadius: Radius.round,
    },
    dotBlue: {
        backgroundColor: Colors.primary,
    },
    dotBlack: {
        backgroundColor: Colors.black,
    },
    pathLine: {
        flex: 1,
        width: 2,
        backgroundColor: Colors.border,
        marginVertical: hp(0.4),
    },
    inputsColumn: {
        flex: 1,
    },
    inputBox: {
        flexDirection: "row",
        alignItems: "center",
        height: hp(5.5),
        borderRadius: Radius.md,
        paddingHorizontal: wp(3),
        backgroundColor: "#F4F5FC",
    },
    inputBoxActive: {
        backgroundColor: "#EEF0FF",
        borderWidth: 1.5,
        borderColor: Colors.primary,
    },
    inputText: {
        flex: 1,
        fontSize: FontSize.sm,
        fontWeight: "600",
        color: Colors.black,
        padding: 0,
    },
    inputDivider: {
        height: hp(1),
    },
    swapBtn: {
        width: wp(9),
        height: wp(9),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
        marginLeft: wp(2),
    },

    // Current location
    currentLocationRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.8),
    },
    currentLocationIcon: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
        marginRight: wp(3),
    },
    currentLocationText: {
        flex: 1,
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Section
    sectionDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginHorizontal: wp(4),
        marginVertical: hp(0.5),
    },
    sectionLabel: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.textLight,
        letterSpacing: 1,
        textTransform: "uppercase",
        paddingHorizontal: wp(4),
        paddingTop: hp(1.5),
        paddingBottom: hp(0.5),
    },

    // Place Row
    resultsList: {
        flex: 1,
    },
    placeRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.6),
        borderBottomWidth: 1,
        borderBottomColor: "#F4F5FC",
    },
    placeRowLast: {
        borderBottomWidth: 0,
    },
    placeIconWrap: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#F4F5FC",
        justifyContent: "center",
        alignItems: "center",
        marginRight: wp(3),
    },
    placeInfo: {
        flex: 1,
    },
    placeNameRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        marginBottom: hp(0.3),
    },
    placeName: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.black,
        flex: 1,
    },
    placeAddress: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    tag: {
        backgroundColor: "#EEF0FF",
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.2),
        borderRadius: Radius.xs,
    },
    tagText: {
        fontSize: hp(1.2),
        fontWeight: "700",
        color: Colors.primary,
    },

    // Empty State
    emptyState: {
        alignItems: "center",
        paddingTop: hp(8),
        gap: hp(1),
    },
    emptyTitle: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.black,
        marginTop: hp(1),
    },
    emptySubtitle: {
        fontSize: FontSize.sm,
        color: Colors.textLight,
        fontWeight: "500",
    },

    // Confirm Button
    confirmWrapper: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: wp(4),
        paddingTop: hp(1.5),
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    confirmBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2.5),
        backgroundColor: Colors.black,
        height: hp(6.5),
        borderRadius: Radius.xl,
    },
    confirmBtnText: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.white,
        letterSpacing: 0.5,
    },
});