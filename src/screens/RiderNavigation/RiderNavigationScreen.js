import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Animated,
    Dimensions,
    Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import MapView from "react-native-maps";


const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// ── Phases ───────────────────────────────────────────────────────────────────
const PHASES = {
    TO_PICKUP: "to_pickup",
    ARRIVED_PICKUP: "arrived_pickup",
    TO_DESTINATION: "to_destination",
    COMPLETED: "completed",
};

const MOCK = {
    passenger: "Amir Khan",
    passengerRating: 4.8,
    pickup: "Bhimnagar, Mumbai, Maharashtra",
    destination: "Gate Way of India, Colaba",
    pickupDistance: "1.2 km",
    pickupEta: "4 min",
    destinationDistance: "8.4 km",
    destinationEta: "22 min",
    fare: "MXN 110",
    paymentMethod: "Cash",
};

export default function RiderNavigationScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [phase, setPhase] = useState(PHASES.TO_PICKUP);
    const slideAnim = useRef(new Animated.Value(0)).current;
    const carAnim = useRef(new Animated.Value(0)).current;

    // Animate car on map continuously
    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(carAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
                Animated.timing(carAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, []);

    // Slide card on phase change
    useEffect(() => {
        Animated.spring(slideAnim, {
            toValue: 1,
            tension: 60,
            friction: 10,
            useNativeDriver: true,
        }).start(() => slideAnim.setValue(0));
    }, [phase]);

    const carX = carAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [wp(20), wp(55)],
    });

    const handleArrivedAtPickup = () => setPhase(PHASES.ARRIVED_PICKUP);
    const handleStartRide = () => setPhase(PHASES.TO_DESTINATION);
    const handleCompleteRide = () => setPhase(PHASES.COMPLETED);

    const handleSOS = () => {
        Alert.alert("SOS", "Emergency services will be notified!", [
            { text: "Cancel", style: "cancel" },
            { text: "Confirm SOS", style: "destructive" },
        ]);
    };

    if (phase === PHASES.COMPLETED) {
        return <CompletedView insets={insets} navigation={navigation} />;
    }

    const isToPickup = phase === PHASES.TO_PICKUP;
    const isArrivedPickup = phase === PHASES.ARRIVED_PICKUP;
    const isToDestination = phase === PHASES.TO_DESTINATION;

    return (
        <View style={styles.container}>
            {/* ── Map ───────────────────────────────────────────────── */}
            {/* <Image
                source={Images.mapBackground}
                style={styles.mapBg}
                resizeMode="cover"
            /> */}
            <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: 31.5204,
        longitude: 74.3587,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    />

            {/* Map overlay */}
            <View style={styles.mapOverlay} />

            {/* Animated car on map */}
            <Animated.View style={[styles.carOnMap, { transform: [{ translateX: carX }] }]}>
                <Image source={Images.carBlack} style={styles.carImage} resizeMode="contain" />
            </Animated.View>

            {/* Pickup marker */}
            {(isToPickup || isArrivedPickup) && (
                <View style={[styles.mapMarker, styles.pickupMarker]}>
                    <Ionicons name="person-circle" size={wp(8)} color={Colors.primary} />
                    <View style={styles.markerLabel}>
                        <Text style={styles.markerText}>Pickup</Text>
                    </View>
                </View>
            )}

            {/* Destination marker */}
            {isToDestination && (
                <View style={[styles.mapMarker, styles.destinationMarker]}>
                    <Ionicons name="location" size={wp(8)} color={Colors.black} />
                    <View style={styles.markerLabel}>
                        <Text style={styles.markerText}>Drop-off</Text>
                    </View>
                </View>
            )}

            {/* ── Top Bar ───────────────────────────────────────────── */}
            <View style={[styles.topBar, { top: insets.top + hp(1) }]}>
                {/* Phase pill */}
                <View style={[
                    styles.phasePill,
                    isToDestination && styles.phasePillDark,
                ]}>
                    <Ionicons
                        name={isToDestination ? "navigate" : "person"}
                        size={wp(4)}
                        color={Colors.white}
                    />
                    <Text style={styles.phasePillText}>
                        {isToPickup && `${MOCK.pickupEta} to Pickup`}
                        {isArrivedPickup && "Arrived at Pickup"}
                        {isToDestination && `${MOCK.destinationEta} to Drop-off`}
                    </Text>
                </View>

                {/* SOS Button */}
                <TouchableOpacity style={styles.sosBtn} onPress={handleSOS} activeOpacity={0.8}>
                    <Text style={styles.sosBtnText}>SOS</Text>
                </TouchableOpacity>
            </View>

            {/* ── Bottom Card ───────────────────────────────────────── */}
            <Animated.View
                style={[
                    styles.bottomCard,
                    { paddingBottom: insets.bottom + hp(2) },
                ]}
            >
                {/* Drag handle */}
                <View style={styles.dragHandle} />

                {/* ── TO PICKUP PHASE ─────────────────────────────── */}
                {isToPickup && (
                    <>
                        <View style={styles.phaseHeader}>
                            <View style={[styles.phaseIconWrap, { backgroundColor: "#EEF0FF" }]}>
                                <Ionicons name="navigate-outline" size={wp(6)} color={Colors.primary} />
                            </View>
                            <View>
                                <Text style={styles.phaseTitle}>Heading to Pickup</Text>
                                <Text style={styles.phaseSub}>{MOCK.pickupDistance} · {MOCK.pickupEta} away</Text>
                            </View>
                        </View>

                        <PassengerCard />

                        <AddressCard
                            icon="person-circle-outline"
                            label="Pickup Point"
                            address={MOCK.pickup}
                            iconColor={Colors.primary}
                        />

                        <ActionRow navigation={navigation} />

                        <TouchableOpacity
                            style={styles.primaryBtn}
                            onPress={handleArrivedAtPickup}
                            activeOpacity={0.85}
                        >
                            <Ionicons name="checkmark-circle" size={wp(5.5)} color={Colors.white} />
                            <Text style={styles.primaryBtnText}>Arrived at Pickup</Text>
                        </TouchableOpacity>
                    </>
                )}

                {/* ── ARRIVED AT PICKUP PHASE ─────────────────────── */}
                {isArrivedPickup && (
                    <>
                        <View style={styles.phaseHeader}>
                            <View style={[styles.phaseIconWrap, { backgroundColor: "#E6F9EE" }]}>
                                <Ionicons name="checkmark-circle-outline" size={wp(6)} color={Colors.success} />
                            </View>
                            <View>
                                <Text style={styles.phaseTitle}>Arrived at Pickup!</Text>
                                <Text style={styles.phaseSub}>Waiting for passenger...</Text>
                            </View>
                        </View>

                        <PassengerCard />

                        {/* OTP Box */}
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

                        <ActionRow navigation={navigation} />

                        <TouchableOpacity
                            style={styles.primaryBtn}
                            onPress={handleStartRide}
                            activeOpacity={0.85}
                        >
                            <Ionicons name="car-sport" size={wp(5.5)} color={Colors.white} />
                            <Text style={styles.primaryBtnText}>Start Ride</Text>
                        </TouchableOpacity>
                    </>
                )}

                {/* ── TO DESTINATION PHASE ────────────────────────── */}
                {isToDestination && (
                    <>
                        <View style={styles.phaseHeader}>
                            <View style={[styles.phaseIconWrap, { backgroundColor: "#1a1a1a" }]}>
                                <Ionicons name="navigate" size={wp(6)} color={Colors.white} />
                            </View>
                            <View>
                                <Text style={styles.phaseTitle}>Ride in Progress</Text>
                                <Text style={styles.phaseSub}>{MOCK.destinationDistance} · {MOCK.destinationEta}</Text>
                            </View>
                        </View>

                        <PassengerCard />

                        <AddressCard
                            icon="location-outline"
                            label="Drop-off Point"
                            address={MOCK.destination}
                            iconColor={Colors.black}
                        />

                        {/* Fare */}
                        <View style={styles.fareCard}>
                            <View style={styles.fareLeft}>
                                <Ionicons name="cash-outline" size={wp(5)} color={Colors.primary} />
                                <View>
                                    <Text style={styles.fareLabel}>Total Fare</Text>
                                    <Text style={styles.fareValue}>{MOCK.fare}</Text>
                                </View>
                            </View>
                            <View style={styles.fareRight}>
                                <Ionicons name="wallet-outline" size={wp(4)} color={Colors.textLight} />
                                <Text style={styles.farePayment}>{MOCK.paymentMethod}</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.primaryBtn, { backgroundColor: Colors.black }]}
                            onPress={handleCompleteRide}
                            activeOpacity={0.85}
                        >
                            <Ionicons name="flag" size={wp(5.5)} color={Colors.white} />
                            <Text style={styles.primaryBtnText}>Complete Ride</Text>
                        </TouchableOpacity>
                    </>
                )}
            </Animated.View>
        </View>
    );
}

// ── Passenger Card ────────────────────────────────────────────────────────────
function PassengerCard() {
    return (
        <View style={styles.passengerCard}>
            <Image source={Images.profilePic} style={styles.passengerAvatar} />
            <View style={styles.passengerInfo}>
                <Text style={styles.passengerName}>{MOCK.passenger}</Text>
                <View style={styles.passengerMeta}>
                    <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                    <Text style={styles.passengerRating}>{MOCK.passengerRating}</Text>
                </View>
            </View>
        </View>
    );
}

// ── Address Card ──────────────────────────────────────────────────────────────
function AddressCard({ icon, label, address, iconColor }) {
    return (
        <View style={styles.addressCard}>
            <View style={[styles.addressIconWrap, { backgroundColor: iconColor === Colors.primary ? "#EEF0FF" : "#F4F5FC" }]}>
                <Ionicons name={icon} size={wp(5)} color={iconColor} />
            </View>
            <View style={styles.addressInfo}>
                <Text style={styles.addressLabel}>{label}</Text>
                <Text style={styles.addressValue} numberOfLines={2}>{address}</Text>
            </View>
        </View>
    );
}

// ── Action Row (Call + Chat) ───────────────────────────────────────────────────
function ActionRow({ navigation }) {
    return (
        <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
                <Ionicons name="call" size={wp(5.5)} color={Colors.primary} />
                <Text style={styles.actionBtnText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.actionBtn}
                activeOpacity={0.8}
                onPress={() => navigation?.navigate("Chat", {
                    userName: MOCK.passenger,
                    userType: "rider",
                })}
            >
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

// ── Completed View ────────────────────────────────────────────────────────────
function CompletedView({ insets, navigation }) {
    const [selectedRating, setSelectedRating] = useState(0);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <Image source={Images.mapBackground} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={styles.completedOverlay} />
            <View style={[styles.completedCard, { paddingBottom: insets.bottom + hp(3) }]}>
                <View style={styles.completedIconWrap}>
                    <Ionicons name="checkmark-circle" size={wp(18)} color={Colors.success} />
                </View>
                <Text style={styles.completedTitle}>Ride Completed!</Text>
                <Text style={styles.completedSub}>Great job {"\u{1F44F}"}</Text>

                {/* Earnings */}
                <View style={styles.completedEarnings}>
                    <Text style={styles.completedEarningsLabel}>You Earned</Text>
                    <Text style={styles.completedEarningsValue}>{MOCK.fare}</Text>
                    <Text style={styles.completedEarningsMethod}>{MOCK.paymentMethod}</Text>
                </View>

                {/* Trip summary */}
                <View style={styles.completedSummary}>
                    <SummaryItem icon="navigate-outline" label="Distance" value="8.4 km" />
                    <View style={styles.summaryDiv} />
                    <SummaryItem icon="time-outline" label="Duration" value="22 min" />
                    <View style={styles.summaryDiv} />
                    <SummaryItem icon="person-outline" label="Passenger" value={MOCK.passenger.split(" ")[0]} />
                </View>

                {/* Rate passenger */}
                <Text style={styles.rateLabel}>Rate your passenger</Text>
                <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((s) => (
                        <TouchableOpacity key={s} onPress={() => setSelectedRating(s)}>
                            <Ionicons
                                name={s <= selectedRating ? "star" : "star-outline"}
                                size={wp(8)}
                                color="#F59E0B"
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity
                    style={styles.doneBtn}
                    activeOpacity={0.85}
                    onPress={() => navigation?.navigate("RiderHome")}
                >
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

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },

    // Map
    mapBg: {
        position: "absolute",
        width: "100%",
        height: "60%",
        top: 0,
    },
    mapOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "60%",
        backgroundColor: "rgba(0,0,0,0.1)",
    },
    carOnMap: {
        position: "absolute",
        top: "28%",
    },
    carImage: {
        width: wp(22),
        height: hp(6),
    },
    mapMarker: {
        position: "absolute",
        alignItems: "center",
    },
    pickupMarker: {
        top: "18%",
        left: "55%",
    },
    destinationMarker: {
        top: "15%",
        left: "25%",
    },
    markerLabel: {
        backgroundColor: Colors.white,
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.3),
        borderRadius: Radius.sm,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        elevation: 3,
    },
    markerText: {
        fontSize: hp(1.2),
        fontWeight: "700",
        color: Colors.black,
    },

    // Top bar
    topBar: {
        position: "absolute",
        left: wp(4),
        right: wp(4),
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    phasePill: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        backgroundColor: Colors.primary,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1),
        borderRadius: Radius.round,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
        elevation: 8,
    },
    phasePillDark: { backgroundColor: Colors.black },
    phasePillText: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.white,
    },
    sosBtn: {
        backgroundColor: Colors.error,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1),
        borderRadius: Radius.round,
        shadowColor: Colors.error,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
        elevation: 8,
    },
    sosBtnText: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.white,
        letterSpacing: 1,
    },

    // Bottom Card
    bottomCard: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        top: "42%",
        backgroundColor: Colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: wp(5),
        paddingTop: hp(1),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 20,
    },
    dragHandle: {
        width: wp(10),
        height: hp(0.5),
        backgroundColor: Colors.border,
        borderRadius: Radius.round,
        alignSelf: "center",
        marginBottom: hp(2),
    },

    // Phase header
    phaseHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        marginBottom: hp(2),
    },
    phaseIconWrap: {
        width: wp(13),
        height: wp(13),
        borderRadius: Radius.lg,
        justifyContent: "center",
        alignItems: "center",
    },
    phaseTitle: {
        fontSize: FontSize.lg,
        fontWeight: "900",
        color: Colors.black,
    },
    phaseSub: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.2),
    },

    // Passenger card
    passengerCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3),
        marginBottom: hp(1.5),
    },
    passengerAvatar: {
        width: wp(11),
        height: wp(11),
        borderRadius: Radius.round,
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    passengerInfo: { flex: 1 },
    passengerName: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
    },
    passengerMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        marginTop: hp(0.3),
    },
    passengerRating: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },

    // Address card
    addressCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3),
        marginBottom: hp(1.5),
    },
    addressIconWrap: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.md,
        justifyContent: "center",
        alignItems: "center",
    },
    addressInfo: { flex: 1 },
    addressLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },
    addressValue: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.black,
        marginTop: hp(0.2),
    },

    // OTP card
    otpCard: {
        backgroundColor: "#EEF0FF",
        borderRadius: Radius.lg,
        padding: wp(4),
        alignItems: "center",
        marginBottom: hp(1.5),
        gap: hp(1),
    },
    otpLabel: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.textLight,
    },
    otpBoxes: {
        flexDirection: "row",
        gap: wp(3),
    },
    otpDigit: {
        width: wp(13),
        height: wp(13),
        borderRadius: Radius.lg,
        backgroundColor: Colors.white,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    otpDigitText: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.primary,
    },

    // Action row
    actionRow: {
        flexDirection: "row",
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(1.5),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        paddingVertical: hp(1.3),
    },
    actionBtnText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Fare card
    fareCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3.5),
        marginBottom: hp(1.5),
    },
    fareLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2.5),
    },
    fareLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },
    fareValue: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    fareRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1.5),
    },
    farePayment: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.textLight,
    },

    // Primary Button
    primaryBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2.5),
        backgroundColor: Colors.primary,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 8,
    },
    primaryBtnText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },

    // Completed
    completedOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    completedCard: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        padding: wp(6),
        alignItems: "center",
    },
    completedIconWrap: {
        width: wp(24),
        height: wp(24),
        borderRadius: Radius.round,
        backgroundColor: "#E6F9EE",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: hp(1.5),
    },
    completedTitle: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
        marginBottom: hp(0.5),
    },
    completedSub: {
        fontSize: FontSize.md,
        color: Colors.textLight,
        fontWeight: "500",
        marginBottom: hp(2),
    },
    completedEarnings: {
        alignItems: "center",
        backgroundColor: "#EEF0FF",
        borderRadius: Radius.xl,
        paddingVertical: hp(1.5),
        paddingHorizontal: wp(8),
        marginBottom: hp(2),
        width: "100%",
    },
    completedEarningsLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    completedEarningsValue: {
        fontSize: FontSize.xxxl,
        fontWeight: "900",
        color: Colors.primary,
        marginVertical: hp(0.3),
    },
    completedEarningsMethod: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    completedSummary: {
        flexDirection: "row",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.xl,
        paddingVertical: hp(1.5),
        width: "100%",
        marginBottom: hp(2),
    },
    summaryItem: {
        flex: 1,
        alignItems: "center",
        gap: hp(0.3),
    },
    summaryValue: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.black,
    },
    summaryLabel: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "500",
    },
    summaryDiv: {
        width: 1,
        backgroundColor: Colors.border,
        marginVertical: hp(0.5),
    },
    rateLabel: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.textLight,
        marginBottom: hp(1),
    },
    starsRow: {
        flexDirection: "row",
        gap: wp(2),
        marginBottom: hp(2.5),
    },
    doneBtn: {
        width: "100%",
        backgroundColor: Colors.black,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        alignItems: "center",
    },
    doneBtnText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },
});