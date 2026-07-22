import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Alert,
    Dimensions,
    ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker } from "react-native-maps";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import Button from "../../components/Button";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ⚠️ Apni Google API key yahan lagao
const GOOGLE_API_KEY = "AIzaSyBhcA7J8ZefAwlzhuYUNDIf_W3Yzy_16gA";

export default function HomeScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const pickupRef = useRef(null);
    const destinationRef = useRef(null);

    const [selectedRide, setSelectedRide] = useState("CaberBlack");
    const [selectedPayment, setSelectedPayment] = useState("Cash");

    // Location states with coordinates
    const [pickup, setPickup] = useState({
        name: "Current Location",
        address: "",
        latitude: 31.5204,
        longitude: 74.3587,
    });
    const [destination, setDestination] = useState(null);

    // Map region
    const [mapRegion, setMapRegion] = useState({
        latitude: 31.5204,
        longitude: 74.3587,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    });

    const prices = { CaberBlack: 110, CaberPlus: 210 };
    const currentPrice = prices[selectedRide];

    const handleBookNow = () => {
        if (!destination) {
            Alert.alert("Missing Destination", "Please select a destination first.");
            return;
        }
        const rideName = selectedRide === "CaberBlack" ? "Caber Black" : "Caber Plus";
        Alert.alert(
            "Booking Confirmed!",
            `${rideName}\nFrom: ${pickup.name}\nTo: ${destination.name}\nPrice: ${currentPrice} MXN\nPayment: ${selectedPayment}`,
            [{ text: "OK" }]
        );
    };

    const handlePlaceSelect = (field, data, details) => {
        const lat = details?.geometry?.location?.lat;
        const lng = details?.geometry?.location?.lng;
        const location = {
            name: data.structured_formatting?.main_text || data.description,
            address: data.description,
            latitude: lat || null,
            longitude: lng || null,
        };

        if (field === "pickup") {
            setPickup(location);
            if (lat && lng) {
                setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.03, longitudeDelta: 0.03 });
            }
        } else {
            setDestination(location);
            if (lat && lng) {
                setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.05, longitudeDelta: 0.05 });
            }
        }
    };

    const bottomSheetHeight = SCREEN_HEIGHT - insets.top - hp(10);

    return (
        <View style={styles.container}>
            {/* ── Map ─────────────────────────────────────────────── */}
            <MapView style={styles.map} region={mapRegion}>
                {pickup?.latitude && (
                    <Marker
                        coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }}
                        title="Pickup"
                        pinColor={Colors.primary}
                    />
                )}
                {destination?.latitude && (
                    <Marker
                        coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
                        title="Destination"
                        pinColor="black"
                    />
                )}
            </MapView>

            {/* ── Header ──────────────────────────────────────────── */}
            <View style={[styles.headerContainer, { paddingTop: insets.top + hp(1) }]}>
                <Text style={styles.caberLogo}>CABER</Text>
                <TouchableOpacity
                    style={styles.profileContainer}
                    onPress={() => navigation.navigate("Profile")}
                >
                    <Image source={Images.profilePic} style={styles.profilePic} />
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>150 MAX</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* ── Bottom Sheet ─────────────────────────────────────── */}
            <View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
                <View style={styles.dragIndicator} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + hp(3) }]}
                >
                    {/* ── Location Inputs ─────────────────────────── */}
                    <View style={styles.addressSection}>
                        {/* Path indicator */}
                        <View style={styles.pathIndicatorColumn}>
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="walk" size={FontSize.md} color={Colors.primary} />
                            </View>
                            <View style={styles.dottedLine} />
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="navigate" size={FontSize.md} color={Colors.primary} />
                            </View>
                        </View>

                        {/* Google Autocomplete inputs */}
                        <View style={styles.addressBoxesColumn}>
                            {/* Pickup */}
                            <View style={styles.autocompleteWrap}>
                                <GooglePlacesAutocomplete
                                    ref={pickupRef}
                                    placeholder="Pickup location"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("pickup", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en" }}
                                    textInputProps={{
                                        placeholderTextColor: Colors.textLight,
                                        style: styles.googleInput,
                                        defaultValue: pickup?.name || "",
                                    }}
                                    onFail={(error) => {
  console.log(error);
}}
                                    styles={googleStyles}
                                    enablePoweredByContainer={false}
                                    minLength={2}
                                    debounce={300}
                                    keepResultsAfterBlur={true}
                                    renderRow={(data) => <GoogleRow data={data} />}
                                />
                            </View>

                            {/* Destination */}
                            <View style={styles.autocompleteWrap}>
                                <GooglePlacesAutocomplete
                                    ref={destinationRef}
                                    placeholder="Where to?"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("destination", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en" }}
                                    textInputProps={{
                                        placeholderTextColor: Colors.textLight,
                                        style: styles.googleInput,
                                    }}
                                    styles={googleStyles}
                                    enablePoweredByContainer={false}
                                    minLength={2}
                                    debounce={300}
                                    keepResultsAfterBlur={true}
                                    renderRow={(data) => <GoogleRow data={data} />}
                                />
                            </View>
                        </View>
                    </View>

                    {/* ── Choose Ride ─────────────────────────────── */}
                    <Text style={styles.sectionTitle}>Choose Ride</Text>
                    <View style={styles.optionsRow}>
                        {[
                            { key: "CaberBlack", label: "Caber Black", price: "MXN 110", image: Images.carBlack },
                            { key: "CaberPlus", label: "Caber Plus", price: "MXN 210", image: Images.carWhite },
                        ].map((ride) => (
                            <TouchableOpacity
                                key={ride.key}
                                activeOpacity={0.9}
                                style={[
                                    styles.rideCard,
                                    selectedRide === ride.key ? styles.selectedCard : styles.unselectedCard,
                                ]}
                                onPress={() => setSelectedRide(ride.key)}
                            >
                                <Image source={ride.image} style={styles.rideImage} />
                                <View>
                                    <Text style={[styles.rideTitle, selectedRide === ride.key ? styles.selectedText : styles.unselectedText]}>
                                        {ride.label}
                                    </Text>
                                    <Text style={[styles.ridePrice, selectedRide === ride.key ? styles.selectedPriceText : styles.unselectedPriceText]}>
                                        {ride.price}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* ── Pick Payment ─────────────────────────────── */}
                    <Text style={styles.sectionTitle}>Pick Payment</Text>
                    <View style={styles.optionsRow}>
                        {[
                            { key: "Cash", label: "By Cash", image: Images.cashIcon },
                            { key: "Stripe", label: "Stripe", image: Images.coinIcon },
                        ].map((pay) => (
                            <TouchableOpacity
                                key={pay.key}
                                activeOpacity={0.9}
                                style={[
                                    styles.paymentCard,
                                    selectedPayment === pay.key ? styles.selectedCard : styles.unselectedCard,
                                ]}
                                onPress={() => setSelectedPayment(pay.key)}
                            >
                                <Image source={pay.image} style={styles.paymentIcon} />
                                <Text style={[styles.paymentTitle, selectedPayment === pay.key ? styles.selectedText : styles.unselectedText]}>
                                    {pay.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* ── Book Now ─────────────────────────────────── */}
                    <Button
                        title={`${currentPrice} MXN BOOK NOW`}
                        onPress={handleBookNow}
                        variant="dark"
                        style={styles.bookNowBtn}
                    />
                </ScrollView>
            </View>
        </View>
    );
}

// ── Google Row Component ──────────────────────────────────────────────────────
function GoogleRow({ data }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: wp(3), paddingVertical: hp(0.5) }}>
            <View style={{
                width: wp(8), height: wp(8), borderRadius: 999,
                backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center",
            }}>
                <Ionicons name="location-outline" size={wp(4)} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FontSize.sm, fontWeight: "700", color: Colors.black }} numberOfLines={1}>
                    {data.structured_formatting?.main_text || data.description}
                </Text>
                <Text style={{ fontSize: FontSize.xs, color: Colors.textLight, marginTop: 2 }} numberOfLines={1}>
                    {data.structured_formatting?.secondary_text || ""}
                </Text>
            </View>
        </View>
    );
}

// Google autocomplete shared styles
const googleStyles = {
    container: { flex: 0, zIndex: 999 },
    textInputContainer: { backgroundColor: "transparent" },
    listView: {
        backgroundColor: Colors.white,
        borderRadius: Radius.lg,
        marginTop: 2,
        elevation: 10,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        zIndex: 999,
    },
    row: { paddingHorizontal: wp(4), paddingVertical: hp(1) },
    separator: { height: 1, backgroundColor: "#F4F5FC" },
    poweredContainer: { display: "none" },
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    map: { flex: 1 },

    // Header
    headerContainer: {
        position: "absolute", top: 0, left: 0, right: 0,
        flexDirection: "row", justifyContent: "space-between",
        alignItems: "center", paddingHorizontal: wp(6), zIndex: 10,
    },
    caberLogo: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, letterSpacing: 1 },
    profileContainer: { alignItems: "center", position: "relative" },
    profilePic: {
        width: hp(6.2), height: hp(6.2), borderRadius: 999,
        borderWidth: 2.5, borderColor: Colors.white,
    },
    badgeContainer: {
        position: "absolute", bottom: hp(-1.2),
        backgroundColor: "#0000FF", paddingHorizontal: wp(2.5),
        paddingVertical: hp(0.3), borderRadius: Radius.sm,
        elevation: 2,
    },
    badgeText: { fontSize: hp(1.1), fontWeight: "900", color: Colors.white },

    // Bottom Sheet
    bottomSheet: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.white, borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1, shadowRadius: 12, elevation: 24,
    },
    dragIndicator: {
        width: wp(12), height: hp(0.6), backgroundColor: "#E0E0E0",
        borderRadius: 3, marginTop: hp(1.5), alignSelf: "center",
    },
    scrollContent: { paddingHorizontal: wp(6), paddingTop: hp(1.5) },

    // Address section
    addressSection: { flexDirection: "row", alignItems: "flex-start", marginBottom: hp(2) },
    pathIndicatorColumn: {
        alignItems: "center", justifyContent: "space-between",
        height: hp(14), marginRight: wp(3), paddingVertical: hp(1.5),
    },
    pathIconCircle: {
        width: hp(3.6), height: hp(3.6), borderRadius: 999,
        backgroundColor: "#F4F5FC", justifyContent: "center", alignItems: "center",
    },
    dottedLine: {
        width: 1.5, flex: 1, borderWidth: 1,
        borderColor: Colors.border, borderStyle: "dashed", marginVertical: hp(0.5),
    },
    addressBoxesColumn: { flex: 1, gap: hp(1.5) },
    autocompleteWrap: {
        backgroundColor: "#F4F5FC", borderRadius: Radius.lg,
        minHeight: hp(6.2), justifyContent: "center",
        paddingHorizontal: wp(2), overflow: "visible",
    },
    googleInput: {
        fontSize: FontSize.sm, fontWeight: "700",
        color: Colors.black, backgroundColor: "transparent",
        paddingHorizontal: wp(2), height: hp(6),
    },

    // Sections
    sectionTitle: {
        fontSize: FontSize.md, fontWeight: "800", color: Colors.black,
        marginTop: hp(1.5), marginBottom: hp(1.5),
    },
    optionsRow: { flexDirection: "row", justifyContent: "space-between", gap: wp(4), marginBottom: hp(1) },

    // Ride Cards
    rideCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3.5), justifyContent: "space-between", alignItems: "flex-start" },
    rideImage: { width: wp(30), height: wp(20), resizeMode: "contain", alignSelf: "center" },
    rideTitle: { fontSize: FontSize.sm, fontWeight: "800" },
    ridePrice: { fontSize: FontSize.xs, fontWeight: "600", marginTop: hp(0.2) },

    // Payment Cards
    paymentCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3.5), justifyContent: "space-between", alignItems: "flex-start" },
    paymentIcon: { width: wp(12), height: wp(20), resizeMode: "contain" },
    paymentTitle: { fontSize: FontSize.sm, fontWeight: "800" },

    // Card states
    selectedCard: {
        backgroundColor: Colors.primary, shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8,
    },
    unselectedCard: { backgroundColor: "#F4F5FC" },
    selectedText: { color: Colors.white },
    unselectedText: { color: Colors.black },
    selectedPriceText: { color: Colors.white },
    unselectedPriceText: { color: Colors.textLight },

    // Book button
    bookNowBtn: { backgroundColor: Colors.black, height: hp(6.5), borderRadius: Radius.xl, marginTop: hp(3.5) },
});