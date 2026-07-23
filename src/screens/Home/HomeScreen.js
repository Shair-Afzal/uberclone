import React, { useState, useRef, useEffect } from "react";
import {
    View, Text, StyleSheet, Image, TouchableOpacity,
    Alert, Dimensions, ScrollView, Modal, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker ,Polyline} from "react-native-maps";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import * as Location from "expo-location";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import Button from "../../components/Button";
import { useSelector } from "react-redux";
import { socket } from "../../socket/socket";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const GOOGLE_API_KEY = "AIzaSyBhcA7J8ZefAwlzhuYUNDIf_W3Yzy_16gA";

// Fare options
const FARE_OPTIONS = [
    { label: "Economy", fare: 350, duration: 15, icon: "car-outline" },
    { label: "Standard", fare: 500, duration: 20, icon: "car-sport-outline" },
    { label: "Premium", fare: 650, duration: 18, icon: "diamond-outline" },
    { label: "Custom", fare: null, duration: null, icon: "pencil-outline" },
];

export default function HomeScreen({ navigation }) {
    const {user}=useSelector(state=>state.auth)
    const insets = useSafeAreaInsets();
    const pickupRef = useRef(null);
    const destinationRef = useRef(null);

    const [selectedRide, setSelectedRide] = useState("CaberBlack");
    const [selectedPayment, setSelectedPayment] = useState("Cash");
    const [showFareModal, setShowFareModal] = useState(false);
    const [selectedFare, setSelectedFare] = useState(null);
    const [locationLoading, setLocationLoading] = useState(false);

    const [pickup, setPickup] = useState({
        name: "Current Location",
        address: "",
        latitude: 31.5204,
        longitude: 74.3587,
    });
    const [destination, setDestination] = useState(null);
    const [mapRegion, setMapRegion] = useState({
        latitude: 31.5204,
        longitude: 74.3587,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    });

    const prices = { CaberBlack: 110, CaberPlus: 210 };
    const currentPrice = selectedFare?.fare || prices[selectedRide];
    useEffect(()=>{
        socket.emit("join-user",{userId:user?._id})

    },[])

    // ── Get current location ───────────────────────────────────────────────
    const getCurrentLocation = async () => {
        setLocationLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                Alert.alert("Permission Denied", "Location permission is required to use current location.");
                setLocationLoading(false);
                return;
            }
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
            const { latitude, longitude } = loc.coords;

            // Reverse geocode to get address
            const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
            const locationName = address
                ? `${address.name || ""} ${address.street || ""}, ${address.city || ""}`.trim()
                : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

            const currentLoc = {
                name: locationName,
                address: locationName,
                latitude,
                longitude,
            };

            setPickup(currentLoc);
            setMapRegion({ latitude, longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 });
            pickupRef.current?.setAddressText(locationName);
        } catch (err) {
            Alert.alert("Error", "Could not fetch current location. Please try again.");
        } finally {
            setLocationLoading(false);
        }
    };

    // Auto-get location on mount
    useEffect(() => {
        getCurrentLocation();
    }, []);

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
            if (lat && lng) setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.03, longitudeDelta: 0.03 });
        } else {
            setDestination(location);
            if (lat && lng) setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.05, longitudeDelta: 0.05 });
        }
    };

    // ── Build API payload & navigate ───────────────────────────────────────
    const handleBookNow = () => {
        if (!destination) {
            Alert.alert("Missing Destination", "Please select a destination first.");
            return;
        }
        if (!selectedFare) {
            setShowFareModal(true);
            return;
        }

        // Build create ride request payload — matches your Postman format
        const ridePayload = {
            userId:user?._id,
            pickupLocation: pickup.address || pickup.name,
            destination: destination.address || destination.name,
            pickupCoordinates: {
                latitude: pickup.latitude,
                longitude: pickup.longitude,
            },
            destinationCoordinates: {
                latitude: destination.latitude,
                longitude: destination.longitude,
            },
            fare: selectedFare.fare,
            rideType: selectedRide === "CaberBlack" ? "Car" : "Car",
            paymentMethod: selectedPayment,
            // distance & duration can be calculated later with Google Distance Matrix API
            distance: 15,
            duration: selectedFare.duration || null,
        };

        console.log("🚗 Ride Payload:", JSON.stringify(ridePayload, null, 2));

        // Navigate to Search with full data
        navigation.navigate("Search", {
            pickup,
            destination,
            ridePayload,
            selectedRide,
            selectedPayment,
            selectedFare,
        });
    };

    const bottomSheetHeight = SCREEN_HEIGHT - insets.top - hp(10);

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView style={styles.map} region={mapRegion}>
                {pickup?.latitude && (
                    <Marker coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }} title="Pickup" pinColor={Colors.primary} />
                )}
                {destination?.latitude && (
                    <Marker coordinate={{ latitude: destination.latitude, longitude: destination.longitude }} title="Destination" pinColor="black" />
                )}
            </MapView>

            {/* Header */}
            <View style={[styles.headerContainer, { paddingTop: insets.top + hp(1) }]}>
                <Text style={styles.caberLogo}>CABER</Text>
                <TouchableOpacity style={styles.profileContainer} onPress={() => navigation.navigate("Profile")}>
                    <Image source={Images.profilePic} style={styles.profilePic} />
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>150 MAX</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Bottom Sheet */}
            <View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
                <View style={styles.dragIndicator} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + hp(3) }]}
                >
                    {/* Location Inputs */}
                    <View style={styles.addressSection}>
                        <View style={styles.pathIndicatorColumn}>
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="walk" size={FontSize.md} color={Colors.primary} />
                            </View>
                            <View style={styles.dottedLine} />
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="navigate" size={FontSize.md} color={Colors.primary} />
                            </View>
                        </View>

                        <View style={styles.addressBoxesColumn}>
                            {/* Pickup with current location button */}
                            <View style={styles.autocompleteWrap}>
                                <GooglePlacesAutocomplete
                                    ref={pickupRef}
                                    placeholder="Pickup location"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("pickup", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en", components: "country:pk" }}
                                    textInputProps={{ placeholderTextColor: Colors.textLight, style: styles.googleInput, defaultValue: pickup?.name || "" }}
                                    styles={googleStyles}
                                    enablePoweredByContainer={false}
                                    minLength={2}
                                    debounce={300}
                                    keepResultsAfterBlur={true}
                                    renderRow={(data) => <GoogleRow data={data} />}
                                    renderLeftButton={() => (
                                        <TouchableOpacity style={styles.locationBtn} onPress={getCurrentLocation}>
                                            {locationLoading
                                                ? <ActivityIndicator size="small" color={Colors.primary} />
                                                : <Ionicons name="locate" size={wp(4)} color={Colors.primary} />
                                            }
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>

                            {/* Destination */}
                            <View style={styles.autocompleteWrap}>
                                <GooglePlacesAutocomplete
                                    ref={destinationRef}
                                    placeholder="Where to?"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("destination", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en", components: "country:pk" }}
                                    textInputProps={{ placeholderTextColor: Colors.textLight, style: styles.googleInput }}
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

                    {/* Fare Selection Row */}
                    {selectedFare && (
                        <TouchableOpacity style={styles.fareSelectedRow} onPress={() => setShowFareModal(true)}>
                            <View style={styles.fareSelectedLeft}>
                                <Ionicons name="cash-outline" size={wp(5)} color={Colors.primary} />
                                <View>
                                    <Text style={styles.fareSelectedLabel}>{selectedFare.label}</Text>
                                    <Text style={styles.fareSelectedValue}>MXN {selectedFare.fare}</Text>
                                </View>
                            </View>
                            <View style={styles.fareChangeBtn}>
                                <Text style={styles.fareChangeBtnText}>Change</Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Choose Ride */}
                    <Text style={styles.sectionTitle}>Choose Ride</Text>
                    <View style={styles.optionsRow}>
                        {[
                            { key: "CaberBlack", label: "Caber Black", price: "MXN 110", image: Images.carBlack },
                            { key: "CaberPlus", label: "Caber Plus", price: "MXN 210", image: Images.carWhite },
                        ].map((ride) => (
                            <TouchableOpacity
                                key={ride.key}
                                activeOpacity={0.9}
                                style={[styles.rideCard, selectedRide === ride.key ? styles.selectedCard : styles.unselectedCard]}
                                onPress={() => setSelectedRide(ride.key)}
                            >
                                <Image source={ride.image} style={styles.rideImage} />
                                <View>
                                    <Text style={[styles.rideTitle, selectedRide === ride.key ? styles.selectedText : styles.unselectedText]}>{ride.label}</Text>
                                    <Text style={[styles.ridePrice, selectedRide === ride.key ? styles.selectedPriceText : styles.unselectedPriceText]}>{ride.price}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Pick Payment */}
                    <Text style={styles.sectionTitle}>Pick Payment</Text>
                    <View style={styles.optionsRow}>
                        {[
                            { key: "Cash", label: "By Cash", image: Images.cashIcon },
                            { key: "Stripe", label: "Stripe", image: Images.coinIcon },
                        ].map((pay) => (
                            <TouchableOpacity
                                key={pay.key}
                                activeOpacity={0.9}
                                style={[styles.paymentCard, selectedPayment === pay.key ? styles.selectedCard : styles.unselectedCard]}
                                onPress={() => setSelectedPayment(pay.key)}
                            >
                                <Image source={pay.image} style={styles.paymentIcon} />
                                <Text style={[styles.paymentTitle, selectedPayment === pay.key ? styles.selectedText : styles.unselectedText]}>{pay.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Book Now */}
                    <Button
                        title={selectedFare ? `MXN ${selectedFare.fare} · BOOK NOW` : "SELECT FARE & BOOK"}
                        onPress={handleBookNow}
                        variant="dark"
                        style={styles.bookNowBtn}
                    />
                </ScrollView>
            </View>

            {/* ── Fare Modal ─────────────────────────────────────────── */}
            <Modal visible={showFareModal} transparent animationType="slide" onRequestClose={() => setShowFareModal(false)}>
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.modalBg} onPress={() => setShowFareModal(false)} />
                    <View style={[styles.modalCard, { paddingBottom: insets.bottom + hp(2) }]}>
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Select Fare</Text>
                        <Text style={styles.modalSub}>Choose how much you want to pay</Text>

                        {FARE_OPTIONS.map((opt) => (
                            <TouchableOpacity
                                key={opt.label}
                                style={[styles.fareOption, selectedFare?.label === opt.label && styles.fareOptionSelected]}
                                activeOpacity={0.85}
                                onPress={() => {
                                    setSelectedFare(opt.fare ? opt : { ...opt, fare: 650 });
                                    setShowFareModal(false);
                                }}
                            >
                                <View style={[styles.fareOptIcon, selectedFare?.label === opt.label && styles.fareOptIconSelected]}>
                                    <Ionicons name={opt.icon} size={wp(5.5)} color={selectedFare?.label === opt.label ? Colors.white : Colors.primary} />
                                </View>
                                <View style={styles.fareOptInfo}>
                                    <Text style={[styles.fareOptLabel, selectedFare?.label === opt.label && styles.fareOptLabelSelected]}>{opt.label}</Text>
                                    {opt.duration && <Text style={styles.fareOptDuration}>~{opt.duration} min</Text>}
                                </View>
                                <Text style={[styles.fareOptPrice, selectedFare?.label === opt.label && styles.fareOptPriceSelected]}>
                                    {opt.fare ? `MXN ${opt.fare}` : "Custom"}
                                </Text>
                                {selectedFare?.label === opt.label && (
                                    <Ionicons name="checkmark-circle" size={wp(5.5)} color={Colors.white} style={{ marginLeft: wp(2) }} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

function GoogleRow({ data }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: wp(3), paddingVertical: hp(0.5) }}>
            <View style={{ width: wp(8), height: wp(8), borderRadius: 999, backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center" }}>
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

const googleStyles = {
    container: { flex: 0, zIndex: 999 },
    textInputContainer: { backgroundColor: "transparent" },
    listView: { backgroundColor: Colors.white, borderRadius: Radius.lg, marginTop: 2, elevation: 10, shadowColor: Colors.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, zIndex: 999 },
    row: { paddingHorizontal: wp(4), paddingVertical: hp(1) },
    separator: { height: 1, backgroundColor: "#F4F5FC" },
    poweredContainer: { display: "none" },
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    map: { flex: 1 },
    headerContainer: { position: "absolute", top: 0, left: 0, right: 0, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: wp(6), zIndex: 10 },
    caberLogo: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, letterSpacing: 1 },
    profileContainer: { alignItems: "center", position: "relative" },
    profilePic: { width: hp(6.2), height: hp(6.2), borderRadius: 999, borderWidth: 2.5, borderColor: Colors.white },
    badgeContainer: { position: "absolute", bottom: hp(-1.2), backgroundColor: "#0000FF", paddingHorizontal: wp(2.5), paddingVertical: hp(0.3), borderRadius: Radius.sm, elevation: 2 },
    badgeText: { fontSize: hp(1.1), fontWeight: "900", color: Colors.white },

    bottomSheet: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, borderTopLeftRadius: 35, borderTopRightRadius: 35, shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 24 },
    dragIndicator: { width: wp(12), height: hp(0.6), backgroundColor: "#E0E0E0", borderRadius: 3, marginTop: hp(1.5), alignSelf: "center" },
    scrollContent: { paddingHorizontal: wp(6), paddingTop: hp(1.5) },

    addressSection: { flexDirection: "row", alignItems: "flex-start", marginBottom: hp(2) },
    pathIndicatorColumn: { alignItems: "center", justifyContent: "space-between", height: hp(14), marginRight: wp(3), paddingVertical: hp(1.5) },
    pathIconCircle: { width: hp(3.6), height: hp(3.6), borderRadius: 999, backgroundColor: "#F4F5FC", justifyContent: "center", alignItems: "center" },
    dottedLine: { width: 1.5, flex: 1, borderWidth: 1, borderColor: Colors.border, borderStyle: "dashed", marginVertical: hp(0.5) },
    addressBoxesColumn: { flex: 1, gap: hp(1.5) },
    autocompleteWrap: { backgroundColor: "#F4F5FC", borderRadius: Radius.lg, minHeight: hp(6.2), justifyContent: "center", paddingHorizontal: wp(2), overflow: "visible" },
    googleInput: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black, backgroundColor: "transparent", paddingHorizontal: wp(2), height: hp(6) },
    locationBtn: { width: wp(8), height: wp(8), justifyContent: "center", alignItems: "center", marginLeft: wp(1) },

    // Fare selected row
    fareSelectedRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#EEF0FF", borderRadius: Radius.lg, padding: wp(3.5), marginBottom: hp(1.5), borderWidth: 1.5, borderColor: Colors.primary + "40" },
    fareSelectedLeft: { flexDirection: "row", alignItems: "center", gap: wp(2.5) },
    fareSelectedLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    fareSelectedValue: { fontSize: FontSize.md, fontWeight: "900", color: Colors.primary },
    fareChangeBtn: { backgroundColor: Colors.primary, paddingHorizontal: wp(3), paddingVertical: hp(0.6), borderRadius: Radius.round },
    fareChangeBtnText: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.white },

    sectionTitle: { fontSize: FontSize.md, fontWeight: "800", color: Colors.black, marginTop: hp(1.5), marginBottom: hp(1.5) },
    optionsRow: { flexDirection: "row", justifyContent: "space-between", gap: wp(4), marginBottom: hp(1) },
    rideCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3.5), justifyContent: "space-between", alignItems: "flex-start" },
    rideImage: { width: wp(30), height: wp(20), resizeMode: "contain", alignSelf: "center" },
    rideTitle: { fontSize: FontSize.sm, fontWeight: "800" },
    ridePrice: { fontSize: FontSize.xs, fontWeight: "600", marginTop: hp(0.2) },
    paymentCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3.5), justifyContent: "space-between", alignItems: "flex-start" },
    paymentIcon: { width: wp(12), height: wp(20), resizeMode: "contain" },
    paymentTitle: { fontSize: FontSize.sm, fontWeight: "800" },
    selectedCard: { backgroundColor: Colors.primary, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
    unselectedCard: { backgroundColor: "#F4F5FC" },
    selectedText: { color: Colors.white },
    unselectedText: { color: Colors.black },
    selectedPriceText: { color: Colors.white },
    unselectedPriceText: { color: Colors.textLight },
    bookNowBtn: { backgroundColor: Colors.black, height: hp(6.5), borderRadius: Radius.xl, marginTop: hp(3.5) },

    // Modal
    modalOverlay: { flex: 1, justifyContent: "flex-end" },
    modalBg: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" },
    modalCard: { backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: wp(5), paddingTop: hp(1.5) },
    modalHandle: { width: wp(10), height: hp(0.5), backgroundColor: Colors.border, borderRadius: 999, alignSelf: "center", marginBottom: hp(2) },
    modalTitle: { fontSize: FontSize.lg, fontWeight: "900", color: Colors.black, marginBottom: hp(0.5) },
    modalSub: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginBottom: hp(2) },
    fareOption: { flexDirection: "row", alignItems: "center", backgroundColor: "#F4F5FC", borderRadius: Radius.xl, padding: wp(4), marginBottom: hp(1.5), borderWidth: 1.5, borderColor: "transparent" },
    fareOptionSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    fareOptIcon: { width: wp(11), height: wp(11), borderRadius: Radius.lg, backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center", marginRight: wp(3) },
    fareOptIconSelected: { backgroundColor: "rgba(255,255,255,0.2)" },
    fareOptInfo: { flex: 1 },
    fareOptLabel: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },
    fareOptLabelSelected: { color: Colors.white },
    fareOptDuration: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginTop: hp(0.2) },
    fareOptPrice: { fontSize: FontSize.md, fontWeight: "900", color: Colors.primary },
    fareOptPriceSelected: { color: Colors.white },
});