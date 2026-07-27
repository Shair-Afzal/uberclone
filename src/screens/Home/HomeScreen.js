import React, { useState, useRef, useEffect } from "react";
import {
    View, Text, StyleSheet, Image, TouchableOpacity,
    Alert, Dimensions, ScrollView, Modal, ActivityIndicator,
    Animated, PanResponder,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker,Polyline } from "react-native-maps";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import * as Location from "expo-location";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import Button from "../../components/Button";
import { useSelector } from "react-redux";
import { socket } from "../../socket/socket";
import polyline from "@mapbox/polyline";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const GOOGLE_API_KEY = "AIzaSyBhcA7J8ZefAwlzhuYUNDIf_W3Yzy_16gA";

// Sheet positions
const SHEET_COLLAPSED = SCREEN_HEIGHT * 0.50; // map 68% visible — default
const SHEET_EXPANDED  = SCREEN_HEIGHT * 0.30; // sheet expanded — inputs visible

const FARE_OPTIONS = [
    { label: "Economy", fare: 350, duration: 15, icon: "car-outline" },
    { label: "Standard", fare: 500, duration: 20, icon: "car-sport-outline" },
    { label: "Premium", fare: 650, duration: 18, icon: "diamond-outline" },
];

export default function HomeScreen({ navigation }) {
    const { user } = useSelector(state => state.auth);
    const insets = useSafeAreaInsets();
    const pickupRef = useRef(null);
    const destinationRef = useRef(null);

    // Animated sheet position
    const sheetY = useRef(new Animated.Value(SHEET_COLLAPSED)).current;
    const [isExpanded, setIsExpanded] = useState(false);
    const currentY = useRef(SHEET_COLLAPSED);

    const [selectedRide, setSelectedRide] = useState("CaberBlack");
    const [selectedPayment, setSelectedPayment] = useState("Cash");
    const [showFareModal, setShowFareModal] = useState(false);
    const [selectedFare, setSelectedFare] = useState(null);
    const [locationLoading, setLocationLoading] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
const [routeInfo, setRouteInfo] = useState({
  distance: 0,
  duration: 0,
});
const [distanceLoading, setDistanceLoading] = useState(false);

    const [pickup, setPickup] = useState({ name: "Current Location", address: "", latitude: 31.5204, longitude: 74.3587 });
    const [destination, setDestination] = useState(null);
    const [mapRegion, setMapRegion] = useState({ latitude: 31.5204, longitude: 74.3587, latitudeDelta: 0.05, longitudeDelta: 0.05 });

    // Track current Y for PanResponder
    useEffect(() => {
        socket.connect()
        sheetY.addListener(({ value }) => { currentY.current = value; });
        return () => sheetY.removeAllListeners();
    }, []);

    // ── PanResponder for drag ────────────────────────────────────────────────
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dy) > 5,
            onPanResponderMove: (_, gs) => {
                const newY = currentY.current + gs.dy;
                // Clamp between expanded and collapsed
                if (newY >= SHEET_EXPANDED && newY <= SHEET_COLLAPSED) {
                    sheetY.setValue(newY);
                }
            },
            onPanResponderRelease: (_, gs) => {
                // Snap to nearest position
                const midpoint = (SHEET_EXPANDED + SHEET_COLLAPSED) / 2;
                if (gs.dy < -30 || currentY.current < midpoint) {
                    expandSheet();
                } else {
                    collapseSheet();
                }
            },
        })
    ).current;

    const expandSheet = () => {
        Animated.spring(sheetY, { toValue: SHEET_EXPANDED, useNativeDriver: false, tension: 60, friction: 12 }).start();
        setIsExpanded(true);
    };

    const collapseSheet = () => {
        Animated.spring(sheetY, { toValue: SHEET_COLLAPSED, useNativeDriver: false, tension: 60, friction: 12 }).start();
        setIsExpanded(false);
    };

    const toggleSheet = () => {
        if (isExpanded) collapseSheet();
        else expandSheet();
    };

    useEffect(() => { socket.emit("join-user", { userId: user?._id }); }, []);
    useEffect(() => { getCurrentLocation(); }, []);

   const calculateRoute = async (pickupLoc, destinationLoc) => {
  if (
    !pickupLoc?.latitude ||
    !pickupLoc?.longitude ||
    !destinationLoc?.latitude ||
    !destinationLoc?.longitude
  ) {
    return;
  }

  setDistanceLoading(true);

  try {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${pickupLoc.latitude},${pickupLoc.longitude}&destination=${destinationLoc.latitude},${destinationLoc.longitude}&mode=driving&key=${GOOGLE_API_KEY}`;

    const response = await fetch(url);
    const json = await response.json();

    console.log("Directions Response =>", json);

    if (!json.routes || json.routes.length === 0) {
      return;
    }

    const route = json.routes[0];

    //----------------------------------------
    // Distance & Duration
    //----------------------------------------

    const leg = route.legs[0];

    setRouteInfo({
      distance: parseFloat((leg.distance.value / 1000).toFixed(1)),
      duration: Math.ceil(leg.duration.value / 60),
    });

    //----------------------------------------
    // Decode Polyline
    //----------------------------------------

    const points = polyline.decode(route.overview_polyline.points);

    const coordinates = points.map(point => ({
      latitude: point[0],
      longitude: point[1],
    }));

    setRouteCoordinates(coordinates);

  } catch (err) {
    console.log(err);
  } finally {
    setDistanceLoading(false);
  }
};

    const getCurrentLocation = async () => {
        setLocationLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") { Alert.alert("Permission Denied", "Location access required."); return; }
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
            const { latitude, longitude } = loc.coords;
            const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
            const name = addr ? `${addr.name || ""} ${addr.street || ""}, ${addr.city || ""}`.trim() : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            const currentLoc = { name, address: name, latitude, longitude };
            setPickup(currentLoc);
            setMapRegion({ latitude, longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 });
            pickupRef.current?.setAddressText(name);
        } catch { Alert.alert("Error", "Could not get location."); }
        finally { setLocationLoading(false); }
    };

    const handlePlaceSelect = (field, data, details) => {
        console.log("details",details)
        console.log("data",data)
        const lat = details?.geometry?.location?.lat;
        const lng = details?.geometry?.location?.lng;
        const location = { name: data.structured_formatting?.main_text || data.description, address: data.description, latitude: lat || null, longitude: lng || null };
        if (field === "pickup") {
            setPickup(location);
            if (lat && lng) { setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.03, longitudeDelta: 0.03 }); if (destination?.latitude) calculateRoute(location, destination); }
        } else {
            setDestination(location);
            if (lat && lng) { setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.05, longitudeDelta: 0.05 }); calculateRoute(pickup, location); }
        }
    };

    const handleBookNow = () => {
        if (!destination) { Alert.alert("Missing Destination", "Please select a destination first."); return; }
        if (!selectedFare) { setShowFareModal(true); return; }
        const ridePayload = {
            userId: user?._id,
            pickupLocation: pickup.address || pickup.name,
            destination: destination.address || destination.name,
            pickupCoordinates: { latitude: pickup.latitude, longitude: pickup.longitude },
            destinationCoordinates: { latitude: destination.latitude, longitude: destination.longitude },
            distance: routeInfo?.distance || 15,
            duration: routeInfo?.duration || selectedFare.duration || 20,
            fare: selectedFare.fare,
            rideType: "Car",
            paymentMethod: selectedPayment,
        };
        console.log("🚗 Ride Payload:", JSON.stringify(ridePayload, null, 2));
        navigation.navigate("Search", { pickup, destination, ridePayload, selectedRide, selectedPayment, selectedFare,routeCoordinates });
    };

    return (
        <View style={styles.container}>
            {/* Full screen map */}
            <MapView style={StyleSheet.absoluteFill} region={mapRegion}>
                {pickup?.latitude && <Marker coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }} title="Pickup" pinColor={Colors.primary} />}
                {destination?.latitude && <Marker coordinate={{ latitude: destination.latitude, longitude: destination.longitude }} title="Destination" pinColor="black" />}
                {
                   pickup&&destination?
                <Polyline
                coordinates={routeCoordinates}
                strokeColor={Colors.primary}
                strokeWidth={5}
                geodesic={true}
                />:null
            }
            </MapView>

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + hp(1) }]}>
                <Text style={styles.caberLogo}>CABER</Text>
                <TouchableOpacity style={styles.profileContainer} onPress={() => navigation.navigate("Profile")}>
                    <Image source={Images.profilePic} style={styles.profilePic} />
                    <View style={styles.badgeContainer}><Text style={styles.badgeText}>150 MAX</Text></View>
                </TouchableOpacity>
            </View>

            {/* Route pill */}
            {routeInfo && !distanceLoading && (
                <Animated.View style={[styles.routePill, { top: sheetY.interpolate({ inputRange: [SHEET_EXPANDED, SHEET_COLLAPSED], outputRange: [SHEET_EXPANDED - hp(6), SHEET_COLLAPSED - hp(6)], extrapolate: "clamp" }) }]}>
                    <Ionicons name="navigate-outline" size={wp(3.5)} color={Colors.white} />
                    <Text style={styles.routePillText}>{routeInfo.distance} km · {routeInfo.duration} min</Text>
                </Animated.View>
            )}

            {/* ── Animated Bottom Sheet ─────────────────────────────── */}
            <Animated.View style={[styles.bottomSheet, { top: sheetY }]}>

                {/* ── Drag Handle — tap to toggle, drag to move ─────── */}
                <TouchableOpacity
                    onPress={toggleSheet}
                    activeOpacity={0.8}
                    style={styles.handleArea}
                    {...panResponder.panHandlers}
                >
                    <View style={styles.dragBar} />
                    <View style={styles.handleRow}>
                        <Text style={styles.handleLabel}>
                            {isExpanded ? "Set your locations" : "Book a ride"}
                        </Text>
                        <Ionicons
                            name={isExpanded ? "chevron-down" : "chevron-up"}
                            size={wp(5)}
                            color={Colors.textLight}
                        />
                    </View>
                </TouchableOpacity>

                {/* ── Scrollable Content ───────────────────────────────── */}
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + hp(3) }]}
                >
                    {/* Location Inputs */}
                    <View style={styles.addressSection}>
                        <View style={styles.pathCol}>
                            <View style={styles.pathDot}>
                                <Ionicons name="walk" size={FontSize.xs} color={Colors.primary} />
                            </View>
                            <View style={styles.dottedLine} />
                            <View style={styles.pathDot}>
                                <Ionicons name="navigate" size={FontSize.xs} color={Colors.primary} />
                            </View>
                        </View>

                        <View style={styles.inputsCol}>
                            {/* Pickup */}
                            <View style={styles.inputWrap}>
                                <GooglePlacesAutocomplete
                                    ref={pickupRef}
                                    placeholder="Pickup location"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("pickup", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en", components: "country:pk" }}
                                    textInputProps={{ placeholderTextColor: Colors.textLight, style: styles.gInput, defaultValue: pickup?.name || "" }}
                                    styles={gStyles}
                                    enablePoweredByContainer={false}
                                    minLength={2} debounce={300} keepResultsAfterBlur={true}
                                    renderRow={(data) => <GRow data={data} />}
                                    renderLeftButton={() => (
                                        <TouchableOpacity style={styles.locBtn} onPress={getCurrentLocation}>
                                            {locationLoading
                                                ? <ActivityIndicator size="small" color={Colors.primary} />
                                                : <Ionicons name="locate" size={wp(3.8)} color={Colors.primary} />}
                                        </TouchableOpacity>
                                    )}
                                />
                            </View>

                            {/* Destination */}
                            <View style={styles.inputWrap}>
                                <GooglePlacesAutocomplete
                                    ref={destinationRef}
                                    placeholder="Where to?"
                                    fetchDetails={true}
                                    onPress={(data, details = null) => handlePlaceSelect("destination", data, details)}
                                    query={{ key: GOOGLE_API_KEY, language: "en", components: "country:pk" }}
                                    textInputProps={{ placeholderTextColor: Colors.textLight, style: styles.gInput }}
                                    styles={gStyles}
                                    enablePoweredByContainer={false}
                                    minLength={2} debounce={300} keepResultsAfterBlur={true}
                                    renderRow={(data) => <GRow data={data} />}
                                    onFail={(err)=>console.log("error in serach",err)}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Fare + Distance chips */}
                    <View style={styles.chipsRow}>
                        <TouchableOpacity
                            style={[styles.chip, selectedFare && styles.chipSelected]}
                            onPress={() => setShowFareModal(true)}
                            activeOpacity={0.85}
                        >
                            <Ionicons name="cash-outline" size={wp(3.8)} color={selectedFare ? Colors.white : Colors.primary} />
                            <Text style={[styles.chipTxt, selectedFare && styles.chipTxtSelected]}>
                                {selectedFare ? `MXN ${selectedFare.fare}` : "Select Fare"}
                            </Text>
                        </TouchableOpacity>

                        {distanceLoading ? (
                            <View style={styles.chip}>
                                <ActivityIndicator size="small" color={Colors.primary} />
                                <Text style={styles.chipTxt}>Calculating...</Text>
                            </View>
                        ) : routeInfo ? (
                            <View style={styles.chip}>
                                <Ionicons name="navigate-outline" size={wp(3.8)} color={Colors.primary} />
                                <Text style={styles.chipTxt}>{routeInfo.distance} km · {routeInfo.duration} min</Text>
                            </View>
                        ) : null}
                    </View>

                    {/* Choose Ride */}
                    <Text style={styles.sectionTitle}>Choose Ride</Text>
                    <View style={styles.optionsRow}>
                        {[
                            { key: "CaberBlack", label: "Caber Black", price: "MXN 110", image: Images.carBlack },
                            { key: "CaberPlus", label: "Caber Plus", price: "MXN 210", image: Images.carWhite },
                        ].map((ride) => (
                            <TouchableOpacity key={ride.key} activeOpacity={0.9}
                                style={[styles.rideCard, selectedRide === ride.key ? styles.selectedCard : styles.unselectedCard]}
                                onPress={() => setSelectedRide(ride.key)}>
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
                            <TouchableOpacity key={pay.key} activeOpacity={0.9}
                                style={[styles.paymentCard, selectedPayment === pay.key ? styles.selectedCard : styles.unselectedCard]}
                                onPress={() => setSelectedPayment(pay.key)}>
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
                        style={styles.bookBtn}
                    />
                </ScrollView>
            </Animated.View>

            {/* ── Fare Modal ─────────────────────────────────────────── */}
            <Modal visible={showFareModal} transparent animationType="slide" onRequestClose={() => setShowFareModal(false)}>
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setShowFareModal(false)} />
                    <View style={[styles.modalCard, { paddingBottom: insets.bottom + hp(3) }]}>
                        <View style={styles.modalHandle} />
                        <Text style={styles.modalTitle}>Select Fare</Text>
                        <Text style={styles.modalSub}>Choose how much you want to pay</Text>
                        {FARE_OPTIONS.map((opt) => {
                            const isSel = selectedFare?.label === opt.label;
                            return (
                                <TouchableOpacity key={opt.label}
                                    style={[styles.fareOpt, isSel && styles.fareOptSel]}
                                    activeOpacity={0.85}
                                    onPress={() => { setSelectedFare(opt); setShowFareModal(false); }}>
                                    <View style={[styles.fareOptIcon, isSel && styles.fareOptIconSel]}>
                                        <Ionicons name={opt.icon} size={wp(5.5)} color={isSel ? Colors.white : Colors.primary} />
                                    </View>
                                    <View style={styles.fareOptInfo}>
                                        <Text style={[styles.fareOptLabel, isSel && { color: Colors.white }]}>{opt.label}</Text>
                                        <Text style={[styles.fareOptDur, isSel && { color: "rgba(255,255,255,0.7)" }]}>~{opt.duration} min</Text>
                                    </View>
                                    <Text style={[styles.fareOptPrice, isSel && { color: Colors.white }]}>MXN {opt.fare}</Text>
                                    {isSel && <Ionicons name="checkmark-circle" size={wp(5.5)} color={Colors.white} style={{ marginLeft: wp(2) }} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

function GRow({ data }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", gap: wp(2.5), paddingVertical: hp(0.4) }}>
            <View style={{ width: wp(7), height: wp(7), borderRadius: 999, backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center" }}>
                <Ionicons name="location-outline" size={wp(3.8)} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FontSize.sm, fontWeight: "700", color: Colors.black }} numberOfLines={1}>
                    {data.structured_formatting?.main_text || data.description}
                </Text>
                <Text style={{ fontSize: FontSize.xs, color: Colors.textLight, marginTop: 1 }} numberOfLines={1}>
                    {data.structured_formatting?.secondary_text || ""}
                </Text>
            </View>
        </View>
    );
}

const gStyles = {
    container: { flex: 0, zIndex: 999 },
    textInputContainer: { backgroundColor: "transparent" },
    listView: { backgroundColor: Colors.white, borderRadius: Radius.lg, marginTop: 2, elevation: 10, shadowColor: Colors.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, zIndex: 999 },
    row: { paddingHorizontal: wp(4), paddingVertical: hp(0.8) },
    separator: { height: 1, backgroundColor: "#F4F5FC" },
    poweredContainer: { display: "none" },
};

const styles = StyleSheet.create({
    container: { flex: 1 },

    // Header
    header: { position: "absolute", top: 0, left: 0, right: 0, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: wp(6), zIndex: 10 },
    caberLogo: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, letterSpacing: 1 },
    profileContainer: { alignItems: "center", position: "relative" },
    profilePic: { width: hp(6.2), height: hp(6.2), borderRadius: 999, borderWidth: 2.5, borderColor: Colors.white },
    badgeContainer: { position: "absolute", bottom: hp(-1.2), backgroundColor: "#0000FF", paddingHorizontal: wp(2.5), paddingVertical: hp(0.3), borderRadius: Radius.sm, elevation: 2 },
    badgeText: { fontSize: hp(1.1), fontWeight: "900", color: Colors.white },

    // Route pill
    routePill: { position: "absolute", alignSelf: "center", flexDirection: "row", alignItems: "center", gap: wp(2), backgroundColor: Colors.primary, paddingHorizontal: wp(4), paddingVertical: hp(0.8), borderRadius: Radius.round, elevation: 6, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 6 },
    routePillText: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.white },

    // Bottom Sheet
    bottomSheet: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 24 },

    // Handle area — tap + drag
    handleArea: { paddingHorizontal: wp(5), paddingBottom: hp(1) },
    dragBar: { width: wp(12), height: hp(0.55), backgroundColor: "#E0E0E0", borderRadius: 3, alignSelf: "center", marginTop: hp(1.2), marginBottom: hp(1) },
    handleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    handleLabel: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },

    scrollContent: { paddingHorizontal: wp(5), paddingTop: hp(0.5) },

    // Address section
    addressSection: { flexDirection: "row", alignItems: "flex-start", marginBottom: hp(1.5) },
    pathCol: { alignItems: "center", justifyContent: "space-between", height: hp(12), marginRight: wp(2.5), paddingVertical: hp(1) },
    pathDot: { width: hp(3), height: hp(3), borderRadius: 999, backgroundColor: "#F4F5FC", justifyContent: "center", alignItems: "center" },
    dottedLine: { width: 1.5, flex: 1, borderWidth: 1, borderColor: Colors.border, borderStyle: "dashed", marginVertical: hp(0.4) },
    inputsCol: { flex: 1, gap: hp(1.2) },
    inputWrap: { backgroundColor: "#F4F5FC", borderRadius: Radius.lg, minHeight: hp(5.5), justifyContent: "center", paddingHorizontal: wp(1.5), overflow: "visible" },
    gInput: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black, backgroundColor: "transparent", paddingHorizontal: wp(2), height: hp(5.5) },
    locBtn: { width: wp(8), height: wp(8), justifyContent: "center", alignItems: "center", marginLeft: wp(1) },

    // Chips
    chipsRow: { flexDirection: "row", gap: wp(2), marginBottom: hp(1.5), flexWrap: "wrap" },
    chip: { flexDirection: "row", alignItems: "center", gap: wp(1.5), backgroundColor: "#F4F5FC", borderRadius: Radius.round, paddingHorizontal: wp(3), paddingVertical: hp(0.8), borderWidth: 1.5, borderColor: Colors.border },
    chipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    chipTxt: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.black },
    chipTxtSelected: { color: Colors.white },

    sectionTitle: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black, marginTop: hp(0.5), marginBottom: hp(1) },
    optionsRow: { flexDirection: "row", justifyContent: "space-between", gap: wp(3), marginBottom: hp(1) },

    rideCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3), justifyContent: "space-between", alignItems: "flex-start" },
    rideImage: { width: wp(28), height: wp(18), resizeMode: "contain", alignSelf: "center" },
    rideTitle: { fontSize: FontSize.xs, fontWeight: "800" },
    ridePrice: { fontSize: hp(1.3), fontWeight: "600", marginTop: hp(0.2) },

    paymentCard: { flex: 1, borderRadius: Radius.lg, padding: wp(3), justifyContent: "space-between", alignItems: "flex-start" },
    paymentIcon: { width: wp(10), height: wp(16), resizeMode: "contain" },
    paymentTitle: { fontSize: FontSize.xs, fontWeight: "800" },

    selectedCard: { backgroundColor: Colors.primary, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 8 },
    unselectedCard: { backgroundColor: "#F4F5FC" },
    selectedText: { color: Colors.white },
    unselectedText: { color: Colors.black },
    selectedPriceText: { color: Colors.white },
    unselectedPriceText: { color: Colors.textLight },
    bookBtn: { backgroundColor: Colors.black, height: hp(6), borderRadius: Radius.xl, marginTop: hp(1.5) },

    // Modal
    modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
    modalCard: { backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: wp(5), paddingTop: hp(1.5) },
    modalHandle: { width: wp(10), height: hp(0.5), backgroundColor: Colors.border, borderRadius: 999, alignSelf: "center", marginBottom: hp(2) },
    modalTitle: { fontSize: FontSize.lg, fontWeight: "900", color: Colors.black, marginBottom: hp(0.4) },
    modalSub: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginBottom: hp(2) },
    fareOpt: { flexDirection: "row", alignItems: "center", backgroundColor: "#F4F5FC", borderRadius: Radius.xl, padding: wp(4), marginBottom: hp(1.5), borderWidth: 1.5, borderColor: "transparent" },
    fareOptSel: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    fareOptIcon: { width: wp(11), height: wp(11), borderRadius: Radius.lg, backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center", marginRight: wp(3) },
    fareOptIconSel: { backgroundColor: "rgba(255,255,255,0.2)" },
    fareOptInfo: { flex: 1 },
    fareOptLabel: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },
    fareOptDur: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginTop: hp(0.2) },
    fareOptPrice: { fontSize: FontSize.md, fontWeight: "900", color: Colors.primary },
});