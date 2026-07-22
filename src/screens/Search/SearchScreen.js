import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";

// ⚠️ Apni Google API key yahan lagao
const GOOGLE_API_KEY = "YOUR_GOOGLE_API_KEY_HERE";

export default function SearchScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const pickupRef = useRef(null);
    const destinationRef = useRef(null);

    const [pickup, setPickup] = useState(null);
    const [destination, setDestination] = useState(null);
    const [activeField, setActiveField] = useState("pickup");

    const canConfirm = pickup && destination;

    const handleConfirm = () => {
        if (!canConfirm) return;
        navigation.navigate("Ride", {
            pickup: {
                name: pickup.name,
                address: pickup.address,
                latitude: pickup.latitude,
                longitude: pickup.longitude,
            },
            destination: {
                name: destination.name,
                address: destination.address,
                latitude: destination.latitude,
                longitude: destination.longitude,
            },
        });
    };

    const handlePlaceSelect = (field, data, details) => {
        const location = {
            name: data.structured_formatting?.main_text || data.description,
            address: data.description,
            latitude: details?.geometry?.location?.lat || null,
            longitude: details?.geometry?.location?.lng || null,
        };
        if (field === "pickup") {
            setPickup(location);
            setActiveField("destination");
            setTimeout(() => destinationRef.current?.focus(), 300);
        } else {
            setDestination(location);
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation?.goBack()} activeOpacity={0.7}>
                    <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Plan your ride</Text>
                <View style={styles.backBtn} />
            </View>

            {/* Input Card */}
            <View style={styles.inputCard}>
                <View style={styles.pathColumn}>
                    <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
                    <View style={styles.pathLine} />
                    <View style={[styles.dot, { backgroundColor: Colors.black }]} />
                </View>

                <View style={styles.inputsColumn}>
                    {/* Pickup Autocomplete */}
                    <GooglePlacesAutocomplete
                        ref={pickupRef}
                        placeholder="Enter pickup location"
                        fetchDetails={true}
                        onPress={(data, details = null) => handlePlaceSelect("pickup", data, details)}
                        query={{ key: GOOGLE_API_KEY, language: "en" }}
                        textInputProps={{
                            onFocus: () => setActiveField("pickup"),
                            placeholderTextColor: Colors.textLight,
                            style: {
                                height: hp(5.5),
                                fontSize: FontSize.sm,
                                fontWeight: "600",
                                color: Colors.black,
                                backgroundColor: activeField === "pickup" ? "#EEF0FF" : "#F4F5FC",
                                borderRadius: Radius.md,
                                paddingHorizontal: wp(3),
                                borderWidth: activeField === "pickup" ? 1.5 : 0,
                                borderColor: Colors.primary,
                            },
                        }}
                        styles={{
                            container: { flex: 0, zIndex: 100 },
                            listView: {
                                backgroundColor: Colors.white,
                                borderRadius: Radius.lg,
                                marginTop: hp(0.5),
                                elevation: 8,
                                shadowColor: Colors.black,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                            },
                            row: { paddingHorizontal: wp(4), paddingVertical: hp(1.5) },
                            description: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.black },
                            separator: { height: 1, backgroundColor: "#F4F5FC" },
                            poweredContainer: { display: "none" },
                        }}
                        renderRow={(data) => (
                            <View style={rowStyles.row}>
                                <View style={rowStyles.iconWrap}>
                                    <Ionicons name="location-outline" size={wp(4)} color={Colors.primary} />
                                </View>
                                <View style={rowStyles.textWrap}>
                                    <Text style={rowStyles.main} numberOfLines={1}>
                                        {data.structured_formatting?.main_text || data.description}
                                    </Text>
                                    <Text style={rowStyles.sub} numberOfLines={1}>
                                        {data.structured_formatting?.secondary_text || ""}
                                    </Text>
                                </View>
                            </View>
                        )}
                        enablePoweredByContainer={false}
                        minLength={2}
                        debounce={300}
                        keepResultsAfterBlur={true}
                        nearbyPlacesAPI="GooglePlacesSearch"
                    />

                    <View style={{ height: hp(1) }} />

                    {/* Destination Autocomplete */}
                    <GooglePlacesAutocomplete
                        ref={destinationRef}
                        placeholder="Where to?"
                        fetchDetails={true}
                        onPress={(data, details = null) => handlePlaceSelect("destination", data, details)}
                        query={{ key: GOOGLE_API_KEY, language: "en" }}
                        textInputProps={{
                            onFocus: () => setActiveField("destination"),
                            placeholderTextColor: Colors.textLight,
                            style: {
                                height: hp(5.5),
                                fontSize: FontSize.sm,
                                fontWeight: "600",
                                color: Colors.black,
                                backgroundColor: activeField === "destination" ? "#EEF0FF" : "#F4F5FC",
                                borderRadius: Radius.md,
                                paddingHorizontal: wp(3),
                                borderWidth: activeField === "destination" ? 1.5 : 0,
                                borderColor: Colors.primary,
                            },
                        }}
                        styles={{
                            container: { flex: 0, zIndex: 99 },
                            listView: {
                                backgroundColor: Colors.white,
                                borderRadius: Radius.lg,
                                marginTop: hp(0.5),
                                elevation: 8,
                                shadowColor: Colors.black,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                            },
                            row: { paddingHorizontal: wp(4), paddingVertical: hp(1.5) },
                            description: { fontSize: FontSize.sm, fontWeight: "600", color: Colors.black },
                            separator: { height: 1, backgroundColor: "#F4F5FC" },
                            poweredContainer: { display: "none" },
                        }}
                        renderRow={(data) => (
                            <View style={rowStyles.row}>
                                <View style={rowStyles.iconWrap}>
                                    <Ionicons name="location-outline" size={wp(4)} color={Colors.primary} />
                                </View>
                                <View style={rowStyles.textWrap}>
                                    <Text style={rowStyles.main} numberOfLines={1}>
                                        {data.structured_formatting?.main_text || data.description}
                                    </Text>
                                    <Text style={rowStyles.sub} numberOfLines={1}>
                                        {data.structured_formatting?.secondary_text || ""}
                                    </Text>
                                </View>
                            </View>
                        )}
                        enablePoweredByContainer={false}
                        minLength={2}
                        debounce={300}
                        keepResultsAfterBlur={true}
                        nearbyPlacesAPI="GooglePlacesSearch"
                    />
                </View>

                {/* Swap Button */}
                <TouchableOpacity
                    style={styles.swapBtn}
                    activeOpacity={0.8}
                    onPress={() => {
                        const tmp = pickup;
                        setPickup(destination);
                        setDestination(tmp);
                        pickupRef.current?.setAddressText(destination?.address || "");
                        destinationRef.current?.setAddressText(tmp?.address || "");
                    }}
                >
                    <Ionicons name="swap-vertical" size={wp(5)} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Selected Locations Preview */}
            {(pickup || destination) && (
                <View style={styles.previewCard}>
                    {pickup && (
                        <View style={styles.previewRow}>
                            <View style={[styles.previewDot, { backgroundColor: Colors.primary }]} />
                            <View style={styles.previewTexts}>
                                <Text style={styles.previewLabel}>Pickup</Text>
                                <Text style={styles.previewValue} numberOfLines={1}>{pickup.name}</Text>
                                {pickup.latitude && (
                                    <Text style={styles.coordText}>
                                        {pickup.latitude.toFixed(5)}, {pickup.longitude.toFixed(5)}
                                    </Text>
                                )}
                            </View>
                            <TouchableOpacity onPress={() => { setPickup(null); pickupRef.current?.clear(); }}>
                                <Ionicons name="close-circle" size={wp(5)} color={Colors.textLight} />
                            </TouchableOpacity>
                        </View>
                    )}
                    {pickup && destination && <View style={styles.previewDivLine} />}
                    {destination && (
                        <View style={styles.previewRow}>
                            <View style={[styles.previewDot, { backgroundColor: Colors.black }]} />
                            <View style={styles.previewTexts}>
                                <Text style={styles.previewLabel}>Destination</Text>
                                <Text style={styles.previewValue} numberOfLines={1}>{destination.name}</Text>
                                {destination.latitude && (
                                    <Text style={styles.coordText}>
                                        {destination.latitude.toFixed(5)}, {destination.longitude.toFixed(5)}
                                    </Text>
                                )}
                            </View>
                            <TouchableOpacity onPress={() => { setDestination(null); destinationRef.current?.clear(); }}>
                                <Ionicons name="close-circle" size={wp(5)} color={Colors.textLight} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            )}

            {/* Confirm Button */}
            {canConfirm && (
                <View style={[styles.confirmWrapper, { paddingBottom: insets.bottom + hp(2) }]}>
                    <TouchableOpacity style={styles.confirmBtn} activeOpacity={0.85} onPress={handleConfirm}>
                        <Ionicons name="car-sport" size={wp(5)} color={Colors.white} />
                        <Text style={styles.confirmBtnText}>Confirm Ride</Text>
                        <Ionicons name="arrow-forward" size={wp(5)} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const rowStyles = StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: wp(3) },
    iconWrap: {
        width: wp(8), height: wp(8), borderRadius: 999,
        backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center",
    },
    textWrap: { flex: 1 },
    main: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black },
    sub: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginTop: 2 },
});

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.white },
    header: {
        flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: wp(4), paddingVertical: hp(1.5),
    },
    backBtn: {
        width: wp(10), height: wp(10), borderRadius: 999,
        backgroundColor: "#F4F5FC", justifyContent: "center", alignItems: "center",
    },
    headerTitle: { fontSize: FontSize.md, fontWeight: "800", color: Colors.black, letterSpacing: 0.3 },
    inputCard: {
        flexDirection: "row", alignItems: "flex-start",
        marginHorizontal: wp(4), marginBottom: hp(1.5),
        backgroundColor: Colors.white, borderRadius: Radius.lg,
        borderWidth: 1.5, borderColor: Colors.border,
        paddingHorizontal: wp(3), paddingVertical: hp(1.2),
        shadowColor: Colors.black, shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06, shadowRadius: 8, elevation: 4, zIndex: 10,
    },
    pathColumn: {
        alignItems: "center", width: wp(5), height: hp(14),
        justifyContent: "space-between", marginRight: wp(3), paddingVertical: hp(1.5),
    },
    dot: { width: wp(2.8), height: wp(2.8), borderRadius: 999 },
    pathLine: { flex: 1, width: 2, backgroundColor: Colors.border, marginVertical: hp(0.4) },
    inputsColumn: { flex: 1 },
    swapBtn: {
        width: wp(9), height: wp(9), borderRadius: 999,
        backgroundColor: "#EEF0FF", justifyContent: "center",
        alignItems: "center", marginLeft: wp(2), marginTop: hp(2),
    },
    previewCard: {
        marginHorizontal: wp(4), marginBottom: hp(1.5),
        backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(4),
    },
    previewRow: { flexDirection: "row", alignItems: "center", gap: wp(3) },
    previewDot: { width: wp(2.5), height: wp(2.5), borderRadius: 999 },
    previewTexts: { flex: 1 },
    previewLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    previewValue: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black },
    coordText: { fontSize: 11, color: Colors.primary, fontWeight: "500", marginTop: 2 },
    previewDivLine: { height: 1, backgroundColor: Colors.border, marginVertical: hp(1), marginLeft: wp(5) },
    confirmWrapper: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        paddingHorizontal: wp(4), paddingTop: hp(1.5),
        backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border,
    },
    confirmBtn: {
        flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: wp(2.5), backgroundColor: Colors.black, height: hp(6.5), borderRadius: Radius.xl,
    },
    confirmBtnText: { fontSize: FontSize.md, fontWeight: "800", color: Colors.white, letterSpacing: 0.5 },
});