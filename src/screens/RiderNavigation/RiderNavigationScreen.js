import React, { useState, useRef, useEffect, useMemo } from "react";
import {
    View, Text, StyleSheet, Image, TouchableOpacity,
    Animated, Dimensions, Alert, ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker, Polyline } from "react-native-maps";
import polyline from "@mapbox/polyline";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import { useDispatch, useSelector } from "react-redux";
import { arrivedRide, startRide, completeRide } from "../../redux/actions/Ride/Rideaction";
import { clearRideRequest } from "../../redux/slices/Ride/Rideslce";
import { showErrorToast, showSuccessToast } from "../../utils/Toast";

const GOOGLE_API_KEY = "AIzaSyBhcA7J8ZefAwlzhuYUNDIf_W3Yzy_16gA";

const PHASES = {
    TO_PICKUP:      "to_pickup",
    ARRIVED_PICKUP: "arrived_pickup",
    TO_DESTINATION: "to_destination",
    COMPLETED:      "completed",
};

export default function RiderNavigationScreen({ navigation }) {
    const dispatch = useDispatch();
    const insets   = useSafeAreaInsets();

    const currentRide = useSelector(state => state.Ride?.currentRide);
    const ride = currentRide?.ride;
    const user = currentRide?.user;

    const pickupCoords = useMemo(() => ({
        latitude:  Number(ride?.pickupCoordinates?.latitude)  || 31.4697,
        longitude: Number(ride?.pickupCoordinates?.longitude) || 74.2728,
    }), [ride?.pickupCoordinates?.latitude, ride?.pickupCoordinates?.longitude]);

    const destCoords = useMemo(() => ({
        latitude:  Number(ride?.destinationCoordinates?.latitude)  || 31.4757,
        longitude: Number(ride?.destinationCoordinates?.longitude) || 74.3575,
    }), [ride?.destinationCoordinates?.latitude, ride?.destinationCoordinates?.longitude]);

    const [phase, setPhase]                   = useState(PHASES.TO_PICKUP);
    const [routeCoordinates, setRouteCoordinates] = useState([]);
    const [routeInfo, setRouteInfo]           = useState(null);
    const [routeLoading, setRouteLoading]     = useState(false);
    const [actionLoading, setActionLoading]   = useState(false); // arrived / start / complete

    const mapRef   = useRef(null);
    const slideAnim = useRef(new Animated.Value(0)).current;

    // ── Google Directions + polyline decode ──────────────────────────────────
    const calculateRoute = async (from, to) => {
        if (!from?.latitude || !to?.latitude) return;
        setRouteLoading(true);
        try {
            const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${from.latitude},${from.longitude}&destination=${to.latitude},${to.longitude}&mode=driving&key=${GOOGLE_API_KEY}`;
            const res  = await fetch(url);
            const json = await res.json();
            if (json.status === "OK" && json.routes?.length > 0) {
                const leg = json.routes[0].legs[0];
                setRouteInfo({
                    distance: parseFloat((leg.distance.value / 1000).toFixed(1)),
                    duration: Math.ceil(leg.duration.value / 60),
                });
                const points = polyline.decode(json.routes[0].overview_polyline.points);
                setRouteCoordinates(points.map(p => ({ latitude: p[0], longitude: p[1] })));
            } else {
                setRouteCoordinates([from, to]); // fallback straight line
            }
        } catch (err) {
            console.error("Directions error:", err);
            setRouteCoordinates([from, to]);
        } finally {
            setRouteLoading(false);
        }
    };

    // ── API: Arrived at pickup ───────────────────────────────────────────────
    const handlearrived = async () => {
        setActionLoading(true);
        try {
            await dispatch(arrivedRide({ rideId: ride?._id })).unwrap();
            showSuccessToast("Marked as arrived!");
            setPhase(PHASES.ARRIVED_PICKUP);
        } catch (err) {
            showErrorToast(typeof err === "string" ? err : "Failed to update status");
        } finally {
            setActionLoading(false);
        }
    };

    // ── API: Start ride ──────────────────────────────────────────────────────
    const handlestartride = async () => {
        setActionLoading(true);
        try {
            await dispatch(startRide({ rideId: ride?._id })).unwrap();
            showSuccessToast("Ride started!");
            setPhase(PHASES.TO_DESTINATION);
        } catch (err) {
            console.log(err)
            showErrorToast(typeof err === "string" ? err : "Failed to start ride");
        } finally {
            setActionLoading(false);
        }
    };

    // ── API: Complete ride ───────────────────────────────────────────────────
    // ✅ FIX: was completeRide?.ride._id — wrong variable name, now ride?._id
    const handlecompleteride = async () => {
        console.log(currentRide)
        setActionLoading(true);
        try {
            await dispatch(completeRide({ rideId: currentRide?._id || currentRide?.ride?._id })).unwrap();
            showSuccessToast("Ride completed!");
            dispatch(clearRideRequest());
            setPhase(PHASES.COMPLETED);
        } catch (err) {
            console.log(err)
            showErrorToast(typeof err === "string" ? err : "Failed to complete ride");
        } finally {
            setActionLoading(false);
        }
    };

    useEffect(() => {
        calculateRoute(pickupCoords, destCoords);
    }, [pickupCoords.latitude, destCoords.latitude]);

    useEffect(() => {
        Animated.spring(slideAnim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true })
            .start(() => slideAnim.setValue(0));
    }, [phase]);

    useEffect(() => {
        if (mapRef.current && pickupCoords.latitude && destCoords.latitude) {
            mapRef.current.fitToCoordinates([pickupCoords, destCoords], {
                edgePadding: { top: 120, right: 60, bottom: 320, left: 60 },
                animated: true,
            });
        }
    }, [routeCoordinates]);

    // Guard — wait for ride data
    // if (!ride) {
    //     return (
    //         <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
    //             <ActivityIndicator size="large" color={Colors.primary} />
    //             <Text style={{ marginTop: hp(1), color: Colors.textLight, fontWeight: "600" }}>
    //                 Loading ride details...
    //             </Text>
    //         </View>
    //     );
    // }

    const handleSOS = () => Alert.alert("SOS", "Emergency services will be notified!", [
        { text: "Cancel", style: "cancel" },
        { text: "Confirm SOS", style: "destructive" },
    ]);

    const isToPickup      = phase === PHASES.TO_PICKUP;
    const isArrivedPickup = phase === PHASES.ARRIVED_PICKUP;
    const isToDestination = phase === PHASES.TO_DESTINATION;

    if (phase === PHASES.COMPLETED) {
        return <CompletedView insets={insets} navigation={navigation} ride={ride} />;
    }

    return (
        <View style={styles.container}>
            {/* Map */}
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFill}
                initialRegion={{
                    latitude:  (pickupCoords.latitude + destCoords.latitude) / 2,
                    longitude: (pickupCoords.longitude + destCoords.longitude) / 2,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
            >
                <Marker coordinate={pickupCoords} title="Pickup" description={ride?.pickupLocation || ""} pinColor={Colors.primary} />
                <Marker coordinate={destCoords}   title="Destination" description={ride?.destination || ""} pinColor="red" />
                {routeCoordinates.length > 0 && (
                    <Polyline coordinates={routeCoordinates} strokeColor={Colors.primary} strokeWidth={5} />
                )}
            </MapView>

            {routeLoading && (
                <View style={styles.routeLoadingWrap}>
                    <ActivityIndicator size="small" color={Colors.primary} />
                    <Text style={styles.routeLoadingTxt}>Getting route...</Text>
                </View>
            )}

            {/* Top bar */}
            <View style={[styles.topBar, { top: insets.top + hp(1) }]}>
                <View style={[styles.phasePill, isToDestination && styles.phasePillDark]}>
                    <Ionicons name={isToDestination ? "navigate" : "person"} size={wp(4)} color={Colors.white} />
                    <Text style={styles.phasePillText}>
                        {isToPickup      && `${routeInfo ? routeInfo.duration + " min" : "—"} to Pickup`}
                        {isArrivedPickup && "Arrived at Pickup"}
                        {isToDestination && `${routeInfo ? routeInfo.duration + " min" : "—"} to Drop-off`}
                    </Text>
                </View>
                <TouchableOpacity style={styles.sosBtn} onPress={handleSOS} activeOpacity={0.8}>
                    <Text style={styles.sosBtnText}>SOS</Text>
                </TouchableOpacity>
            </View>

            {/* Bottom card */}
            <View style={[styles.bottomCard, { paddingBottom: insets.bottom + hp(2) }]}>
                <View style={styles.dragHandle} />

                {/* TO PICKUP */}
                {isToPickup && (
                    <>
                        <PhaseHeader iconName="navigate-outline" iconBg="#EEF0FF" iconColor={Colors.primary}
                            title="Heading to Pickup"
                            sub={routeInfo ? `${routeInfo.distance} km · ${routeInfo.duration} min` : "Calculating..."} />
                        <PassengerCard user={user} />
                        <AddressCard icon="person-circle-outline" label="Pickup Point" address={ride?.pickupLocation} iconColor={Colors.primary} />
                        <ActionRow navigation={navigation} passengerName={user?.fullName} />
                        <ActionButton
                            label="Arrived at Pickup"
                            icon="checkmark-circle"
                            onPress={handlearrived}
                            loading={actionLoading}
                            color={Colors.primary}
                        />
                    </>
                )}

                {/* ARRIVED */}
                {isArrivedPickup && (
                    <>
                        <PhaseHeader iconName="checkmark-circle-outline" iconBg="#E6F9EE" iconColor={Colors.success}
                            title="Arrived at Pickup!" sub="Waiting for passenger..." />
                        <PassengerCard user={user} />
                        <View style={styles.otpCard}>
                            <Text style={styles.otpLabel}>Ask passenger for OTP</Text>
                            <View style={styles.otpBoxes}>
                                {["4", "2", "8", "1"].map((d, i) => (
                                    <View key={i} style={styles.otpDigit}>
                                        <Text style={styles.otpDigitText}>{d}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                        <ActionRow navigation={navigation} passengerName={user?.fullName} />
                        <ActionButton
                            label="Start Ride"
                            icon="car-sport"
                            onPress={handlestartride}
                            loading={actionLoading}
                            color={Colors.primary}
                        />
                    </>
                )}

                {/* TO DESTINATION */}
                {isToDestination && (
                    <>
                        <PhaseHeader iconName="navigate" iconBg="#1a1a1a" iconColor={Colors.white}
                            title="Ride in Progress"
                            sub={routeInfo ? `${routeInfo.distance} km · ${routeInfo.duration} min` : "—"} />
                        <PassengerCard user={user} />
                        <AddressCard icon="location-outline" label="Drop-off Point" address={ride?.destination} iconColor={Colors.black} />
                        <View style={styles.fareCard}>
                            <View style={styles.fareLeft}>
                                <Ionicons name="cash-outline" size={wp(5)} color={Colors.primary} />
                                <View>
                                    <Text style={styles.fareLabel}>Total Fare</Text>
                                    <Text style={styles.fareValue}>MXN {ride?.fare || 0}</Text>
                                </View>
                            </View>
                            <View style={styles.fareRight}>
                                <Ionicons name="wallet-outline" size={wp(4)} color={Colors.textLight} />
                                <Text style={styles.farePayment}>{ride?.paymentMethod || "Cash"}</Text>
                            </View>
                        </View>
                        <ActionButton
                            label="Complete Ride"
                            icon="flag"
                            onPress={handlecompleteride}
                            loading={actionLoading}
                            color={Colors.black}
                        />
                    </>
                )}
            </View>
        </View>
    );
}

// ── ActionButton — shows spinner when loading ─────────────────────────────────
function ActionButton({ label, icon, onPress, loading, color }) {
    return (
        <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: color, opacity: loading ? 0.75 : 1 }]}
            onPress={onPress}
            activeOpacity={0.85}
            disabled={loading}
        >
            {loading ? (
                <>
                    <ActivityIndicator size="small" color={Colors.white} />
                    <Text style={styles.primaryBtnText}>Please wait...</Text>
                </>
            ) : (
                <>
                    <Ionicons name={icon} size={wp(5.5)} color={Colors.white} />
                    <Text style={styles.primaryBtnText}>{label}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}

function PhaseHeader({ iconName, iconBg, iconColor, title, sub }) {
    return (
        <View style={styles.phaseHeader}>
            <View style={[styles.phaseIconWrap, { backgroundColor: iconBg }]}>
                <Ionicons name={iconName} size={wp(6)} color={iconColor} />
            </View>
            <View>
                <Text style={styles.phaseTitle}>{title}</Text>
                <Text style={styles.phaseSub}>{sub}</Text>
            </View>
        </View>
    );
}

function PassengerCard({ user }) {
    return (
        <View style={styles.passengerCard}>
            <Image source={Images.profilePic} style={styles.passengerAvatar} />
            <View style={styles.passengerInfo}>
                <Text style={styles.passengerName}>{user?.fullName || "Passenger"}</Text>
                <View style={styles.passengerMeta}>
                    <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                    <Text style={styles.passengerRating}>4.8</Text>
                </View>
            </View>
        </View>
    );
}

function AddressCard({ icon, label, address, iconColor }) {
    return (
        <View style={styles.addressCard}>
            <View style={[styles.addressIconWrap, { backgroundColor: iconColor === Colors.primary ? "#EEF0FF" : "#F4F5FC" }]}>
                <Ionicons name={icon} size={wp(5)} color={iconColor} />
            </View>
            <View style={styles.addressInfo}>
                <Text style={styles.addressLabel}>{label}</Text>
                <Text style={styles.addressValue} numberOfLines={2}>{address || "—"}</Text>
            </View>
        </View>
    );
}

function ActionRow({ navigation, passengerName }) {
    return (
        <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
                <Ionicons name="call" size={wp(5.5)} color={Colors.primary} />
                <Text style={styles.actionBtnText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}
                onPress={() => navigation?.navigate("Chat", { userName: passengerName || "Passenger", userType: "rider" })}>
                <Ionicons name="chatbubble-ellipses" size={wp(5.5)} color={Colors.primary} />
                <Text style={styles.actionBtnText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
                <Ionicons name="alert-circle-outline" size={wp(5.5)} color={Colors.error} />
                <Text style={[styles.actionBtnText, { color: Colors.error }]}>Issue</Text>
            </TouchableOpacity>
        </View>
    );
}

function CompletedView({ insets, navigation, ride }) {
    const [selectedRating, setSelectedRating] = useState(0);
    return (
        <View style={styles.container}>
            <MapView style={StyleSheet.absoluteFill} initialRegion={{ latitude: 31.4697, longitude: 74.2728, latitudeDelta: 0.05, longitudeDelta: 0.05 }} />
            <View style={styles.completedOverlay} />
            <View style={[styles.completedCard, { paddingBottom: insets.bottom + hp(3) }]}>
                <View style={styles.completedIconWrap}>
                    <Ionicons name="checkmark-circle" size={wp(18)} color={Colors.success} />
                </View>
                <Text style={styles.completedTitle}>Ride Completed!</Text>
                <Text style={styles.completedSub}>Great job 👏</Text>
                <View style={styles.completedEarnings}>
                    <Text style={styles.completedEarningsLabel}>You Earned</Text>
                    <Text style={styles.completedEarningsValue}>MXN {ride?.fare || 0}</Text>
                    <Text style={styles.completedEarningsMethod}>{ride?.paymentMethod || "Cash"}</Text>
                </View>
                <View style={styles.completedSummary}>
                    <SummaryItem icon="navigate-outline" label="Distance" value={`${ride?.distance || 0} km`} />
                    <View style={styles.summaryDiv} />
                    <SummaryItem icon="time-outline" label="Duration" value={`${ride?.duration || 0} min`} />
                </View>
                <Text style={styles.rateLabel}>Rate your passenger</Text>
                <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map(s => (
                        <TouchableOpacity key={s} onPress={() => setSelectedRating(s)}>
                            <Ionicons name={s <= selectedRating ? "star" : "star-outline"} size={wp(8)} color="#F59E0B" />
                        </TouchableOpacity>
                    ))}
                </View>
                <TouchableOpacity style={styles.doneBtn} activeOpacity={0.85} onPress={() => navigation?.navigate("RiderHome")}>
                    <Text style={styles.doneBtnText}>Back to Dashboard</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function SummaryItem({ icon, label, value }) {
    return (
        <View style={styles.summaryItem}>
            <Ionicons name={icon} size={wp(4.5)} color={Colors.primary} />
            <Text style={styles.summaryValue}>{value}</Text>
            <Text style={styles.summaryLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },

    routeLoadingWrap: { position: "absolute", top: hp(14), alignSelf: "center", flexDirection: "row", alignItems: "center", gap: wp(2), backgroundColor: "rgba(255,255,255,0.92)", paddingHorizontal: wp(4), paddingVertical: hp(0.8), borderRadius: Radius.round, elevation: 6 },
    routeLoadingTxt: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.primary },

    topBar: { position: "absolute", left: wp(4), right: wp(4), flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    phasePill: { flexDirection: "row", alignItems: "center", gap: wp(2), backgroundColor: Colors.primary, paddingHorizontal: wp(4), paddingVertical: hp(1), borderRadius: Radius.round, elevation: 8 },
    phasePillDark: { backgroundColor: Colors.black },
    phasePillText: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.white },
    sosBtn: { backgroundColor: Colors.error, paddingHorizontal: wp(4), paddingVertical: hp(1), borderRadius: Radius.round, elevation: 8 },
    sosBtnText: { fontSize: FontSize.sm, fontWeight: "900", color: Colors.white, letterSpacing: 1 },

    bottomCard: { position: "absolute", bottom: 0, left: 0, right: 0, top: "42%", backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: wp(5), paddingTop: hp(1), elevation: 20 },
    dragHandle: { width: wp(10), height: hp(0.5), backgroundColor: Colors.border, borderRadius: Radius.round, alignSelf: "center", marginBottom: hp(2) },

    phaseHeader: { flexDirection: "row", alignItems: "center", gap: wp(3), marginBottom: hp(2) },
    phaseIconWrap: { width: wp(13), height: wp(13), borderRadius: Radius.lg, justifyContent: "center", alignItems: "center" },
    phaseTitle: { fontSize: FontSize.lg, fontWeight: "900", color: Colors.black },
    phaseSub: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginTop: hp(0.2) },

    passengerCard: { flexDirection: "row", alignItems: "center", gap: wp(3), backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3), marginBottom: hp(1.5) },
    passengerAvatar: { width: wp(11), height: wp(11), borderRadius: Radius.round, borderWidth: 2, borderColor: Colors.primary },
    passengerInfo: { flex: 1 },
    passengerName: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },
    passengerMeta: { flexDirection: "row", alignItems: "center", gap: wp(1), marginTop: hp(0.3) },
    passengerRating: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.black },

    addressCard: { flexDirection: "row", alignItems: "center", gap: wp(3), backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3), marginBottom: hp(1.5) },
    addressIconWrap: { width: wp(10), height: wp(10), borderRadius: Radius.md, justifyContent: "center", alignItems: "center" },
    addressInfo: { flex: 1 },
    addressLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    addressValue: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black, marginTop: hp(0.2) },

    otpCard: { backgroundColor: "#EEF0FF", borderRadius: Radius.lg, padding: wp(4), alignItems: "center", marginBottom: hp(1.5), gap: hp(1) },
    otpLabel: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textLight },
    otpBoxes: { flexDirection: "row", gap: wp(3) },
    otpDigit: { width: wp(13), height: wp(13), borderRadius: Radius.lg, backgroundColor: Colors.white, justifyContent: "center", alignItems: "center", elevation: 3 },
    otpDigitText: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.primary },

    actionRow: { flexDirection: "row", gap: wp(2), marginBottom: hp(1.5) },
    actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: wp(1.5), backgroundColor: "#F4F5FC", borderRadius: Radius.lg, paddingVertical: hp(1.3) },
    actionBtnText: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.primary },

    fareCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3.5), marginBottom: hp(1.5) },
    fareLeft: { flexDirection: "row", alignItems: "center", gap: wp(2.5) },
    fareLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    fareValue: { fontSize: FontSize.md, fontWeight: "900", color: Colors.black },
    fareRight: { flexDirection: "row", alignItems: "center", gap: wp(1.5) },
    farePayment: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textLight },

    primaryBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: wp(2.5), borderRadius: Radius.xl, paddingVertical: hp(1.8), elevation: 8 },
    primaryBtnText: { fontSize: FontSize.md, fontWeight: "900", color: Colors.white },

    completedOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)" },
    completedCard: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: wp(6), alignItems: "center" },
    completedIconWrap: { width: wp(24), height: wp(24), borderRadius: 999, backgroundColor: "#E6F9EE", justifyContent: "center", alignItems: "center", marginBottom: hp(1.5) },
    completedTitle: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, marginBottom: hp(0.5) },
    completedSub: { fontSize: FontSize.md, color: Colors.textLight, fontWeight: "500", marginBottom: hp(2) },
    completedEarnings: { alignItems: "center", backgroundColor: "#EEF0FF", borderRadius: Radius.xl, paddingVertical: hp(1.5), paddingHorizontal: wp(8), marginBottom: hp(2), width: "100%" },
    completedEarningsLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8 },
    completedEarningsValue: { fontSize: FontSize.xxxl, fontWeight: "900", color: Colors.primary, marginVertical: hp(0.3) },
    completedEarningsMethod: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500" },
    completedSummary: { flexDirection: "row", backgroundColor: "#F4F5FC", borderRadius: Radius.xl, paddingVertical: hp(1.5), width: "100%", marginBottom: hp(2) },
    summaryItem: { flex: 1, alignItems: "center", gap: hp(0.3) },
    summaryValue: { fontSize: FontSize.sm, fontWeight: "900", color: Colors.black },
    summaryLabel: { fontSize: hp(1.2), color: Colors.textLight, fontWeight: "500" },
    summaryDiv: { width: 1, backgroundColor: Colors.border, marginVertical: hp(0.5) },
    rateLabel: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textLight, marginBottom: hp(1) },
    starsRow: { flexDirection: "row", gap: wp(2), marginBottom: hp(2.5) },
    doneBtn: { width: "100%", backgroundColor: Colors.black, borderRadius: Radius.xl, paddingVertical: hp(1.8), alignItems: "center" },
    doneBtnText: { fontSize: FontSize.md, fontWeight: "900", color: Colors.white },
});