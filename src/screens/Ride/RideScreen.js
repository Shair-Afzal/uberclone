import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import MapView from "react-native-maps";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ── Ride status steps ────────────────────────────────────────────────────────
const STEPS = ["Finding", "Confirmed", "On the way", "Arrived"];

// ── Mock driver data ─────────────────────────────────────────────────────────
const DRIVER = {
    name: "Arjun Mehta",
    rating: 4.92,
    trips: 1240,
    plate: "MH 02 AB 1234",
    car: "Toyota Camry",
    eta: "5 min",
    pickup: "Bhimnagar, Mumbai",
    destination: "Gate Way of India",
    price: "MXN 110",
    paymentMethod: "By Cash",
};

export default function RideScreen() {
    const insets = useSafeAreaInsets();
    const [currentStep, setCurrentStep] = useState(1); // 0-3
    const [isCancelled, setIsCancelled] = useState(false);

    const handleCancel = () => setIsCancelled(true);
    const handleNext = () => {
        if (currentStep < STEPS.length - 1) setCurrentStep((s) => s + 1);
    };

    if (isCancelled) {
        return <CancelledView insets={insets} onRetry={() => setIsCancelled(false)} />;
    }

    return (
        <View style={styles.container}>
            {/* ── Map Background (top 42%) ──────────────────────────── */}
            {/* <Image
                source={Images.mapBackground}
                style={styles.mapBackground}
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

            {/* ── ETA Pill on map ───────────────────────────────────── */}
            <View style={[styles.etaPill, { top: insets.top + hp(2) }]}>
                <Ionicons name="time-outline" size={wp(4)} color={Colors.white} />
                <Text style={styles.etaText}>Driver arrives in {DRIVER.eta}</Text>
            </View>

            {/* ── Progress Steps on map ─────────────────────────────── */}
            <View style={styles.stepsRow}>
                {STEPS.map((step, idx) => {
                    const done = idx < currentStep;
                    const active = idx === currentStep;
                    return (
                        <React.Fragment key={step}>
                            <View style={styles.stepItem}>
                                <View
                                    style={[
                                        styles.stepDot,
                                        done && styles.stepDotDone,
                                        active && styles.stepDotActive,
                                    ]}
                                >
                                    {done ? (
                                        <Ionicons name="checkmark" size={wp(3)} color={Colors.white} />
                                    ) : (
                                        <View
                                            style={[
                                                styles.stepDotInner,
                                                active && styles.stepDotInnerActive,
                                            ]}
                                        />
                                    )}
                                </View>
                                <Text
                                    style={[
                                        styles.stepLabel,
                                        active && styles.stepLabelActive,
                                        done && styles.stepLabelDone,
                                    ]}
                                >
                                    {step}
                                </Text>
                            </View>
                            {idx < STEPS.length - 1 && (
                                <View
                                    style={[styles.stepLine, done && styles.stepLineDone]}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </View>

            {/* ── Bottom Sheet ──────────────────────────────────────── */}
            <View style={[styles.sheet, { paddingBottom: insets.bottom + hp(2) }]}>
                <View style={styles.dragIndicator} />

                <ScrollView showsVerticalScrollIndicator={false}>

                    {/* Status heading */}
                    <View style={styles.statusRow}>
                        <View>
                            <Text style={styles.statusTitle}>
                                {STEPS[currentStep]}
                                {currentStep === 0 ? " driver..." : " your ride"}
                            </Text>
                            <Text style={styles.statusSub}>
                                {currentStep === 0 && "Matching you with a nearby driver"}
                                {currentStep === 1 && "Your driver is confirmed"}
                                {currentStep === 2 && `Driver is ${DRIVER.eta} away`}
                                {currentStep === 3 && "Driver has reached your pickup"}
                            </Text>
                        </View>
                        {/* DEV: next step button */}
                        {currentStep < STEPS.length - 1 && (
                            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
                                <Text style={styles.nextBtnText}>Next →</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* ── Driver Card ────────────────────────────────── */}
                    <View style={styles.driverCard}>
                        {/* Avatar */}
                        <Image source={Images.profilePic} style={styles.driverAvatar} />

                        {/* Info */}
                        <View style={styles.driverInfo}>
                            <Text style={styles.driverName}>{DRIVER.name}</Text>
                            <View style={styles.driverMeta}>
                                <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                                <Text style={styles.driverRating}>{DRIVER.rating}</Text>
                                <Text style={styles.driverDot}>·</Text>
                                <Text style={styles.driverTrips}>{DRIVER.trips} trips</Text>
                            </View>
                            <View style={styles.plateBadge}>
                                <Ionicons name="car-outline" size={wp(3.5)} color={Colors.primary} />
                                <Text style={styles.plateText}>{DRIVER.plate}</Text>
                            </View>
                        </View>

                        {/* Actions */}
                        <View style={styles.driverActions}>
                            <TouchableOpacity style={styles.actionBtn}>
                                <Ionicons name="call" size={wp(5)} color={Colors.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionBtn}>
                                <Ionicons name="chatbubble-ellipses" size={wp(5)} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Car name pill */}
                    <View style={styles.carPill}>
                        <Image source={Images.carBlack} style={styles.carPillImage} />
                        <Text style={styles.carPillText}>{DRIVER.car}</Text>
                    </View>

                    {/* ── Route Summary ──────────────────────────────── */}
                    <View style={styles.routeCard}>
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                            <View style={styles.routeTextWrap}>
                                <Text style={styles.routeLabel}>Pickup</Text>
                                <Text style={styles.routeValue} numberOfLines={1}>
                                    {DRIVER.pickup}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.routeDividerLine} />
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                            <View style={styles.routeTextWrap}>
                                <Text style={styles.routeLabel}>Destination</Text>
                                <Text style={styles.routeValue} numberOfLines={1}>
                                    {DRIVER.destination}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* ── Fare Row ───────────────────────────────────── */}
                    <View style={styles.fareRow}>
                        <View style={styles.fareItem}>
                            <Ionicons name="cash-outline" size={wp(5)} color={Colors.primary} />
                            <View style={styles.fareTexts}>
                                <Text style={styles.fareLabel}>Total Fare</Text>
                                <Text style={styles.fareValue}>{DRIVER.price}</Text>
                            </View>
                        </View>
                        <View style={styles.fareDivider} />
                        <View style={styles.fareItem}>
                            <Ionicons name="wallet-outline" size={wp(5)} color={Colors.primary} />
                            <View style={styles.fareTexts}>
                                <Text style={styles.fareLabel}>Payment</Text>
                                <Text style={styles.fareValue}>{DRIVER.paymentMethod}</Text>
                            </View>
                        </View>
                    </View>

                    {/* ── Cancel Button ──────────────────────────────── */}
                    {currentStep < 2 && (
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            activeOpacity={0.8}
                            onPress={handleCancel}
                        >
                            <Ionicons name="close-circle-outline" size={wp(5)} color={Colors.error} />
                            <Text style={styles.cancelBtnText}>Cancel Ride</Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            </View>
        </View>
    );
}

// ── Cancelled Screen ──────────────────────────────────────────────────────────
function CancelledView({ insets, onRetry }) {
    return (
        <View style={[cancelStyles.container, { paddingTop: insets.top }]}>
            <Image source={Images.mapBackground} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={cancelStyles.overlay} />
            <View style={cancelStyles.card}>
                <View style={cancelStyles.iconWrap}>
                    <Ionicons name="close-circle" size={wp(16)} color={Colors.error} />
                </View>
                <Text style={cancelStyles.title}>Ride Cancelled</Text>
                <Text style={cancelStyles.sub}>
                    Your ride has been cancelled. No charges applied.
                </Text>
                <TouchableOpacity style={cancelStyles.retryBtn} onPress={onRetry}>
                    <Ionicons name="refresh" size={wp(5)} color={Colors.white} />
                    <Text style={cancelStyles.retryText}>Book Again</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    // Map
    mapBackground: {
        position: "absolute",
        width: "100%",
        height: SCREEN_HEIGHT * 0.44,
        top: 0,
    },

    // ETA Pill
    etaPill: {
        position: "absolute",
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1.5),
        backgroundColor: Colors.primary,
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.8),
        borderRadius: Radius.round,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
        elevation: 8,
    },
    etaText: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.white,
    },

    // Progress Steps
    stepsRow: {
        position: "absolute",
        top: wp(20),
        left: wp(4),
        right: wp(4),
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: Colors.white,
        borderRadius: Radius.lg,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 6,
    },
    stepItem: {
        alignItems: "center",
        gap: hp(0.5),
    },
    stepDot: {
        width: wp(6),
        height: wp(6),
        borderRadius: Radius.round,
        backgroundColor: Colors.border,
        justifyContent: "center",
        alignItems: "center",
    },
    stepDotActive: {
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 4,
    },
    stepDotDone: {
        backgroundColor: Colors.primary,
    },
    stepDotInner: {
        width: wp(2),
        height: wp(2),
        borderRadius: Radius.round,
        backgroundColor: Colors.white,
    },
    stepDotInnerActive: {
        backgroundColor: Colors.white,
    },
    stepLabel: {
        fontSize: hp(1.2),
        fontWeight: "600",
        color: Colors.textLight,
        textAlign: "center",
    },
    stepLabelActive: {
        color: Colors.primary,
        fontWeight: "800",
    },
    stepLabelDone: {
        color: Colors.primary,
    },
    stepLine: {
        flex: 1,
        height: 2,
        backgroundColor: Colors.border,
        marginBottom: hp(2.2),
    },
    stepLineDone: {
        backgroundColor: Colors.primary,
    },

    // Bottom Sheet
    sheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        top: SCREEN_HEIGHT * 0.38,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: wp(5),
        paddingTop: hp(1.5),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 20,
    },
    dragIndicator: {
        width: wp(10),
        height: hp(0.5),
        backgroundColor: Colors.border,
        borderRadius: Radius.round,
        alignSelf: "center",
        marginBottom: hp(2),
    },

    // Status
    statusRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: hp(2),
    },
    statusTitle: {
        fontSize: FontSize.lg,
        fontWeight: "900",
        color: Colors.black,
    },
    statusSub: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.3),
    },
    nextBtn: {
        backgroundColor: "#EEF0FF",
        paddingHorizontal: wp(3),
        paddingVertical: hp(0.8),
        borderRadius: Radius.md,
    },
    nextBtnText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Driver Card
    driverCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3.5),
        marginBottom: hp(1.5),
    },
    driverAvatar: {
        width: wp(14),
        height: wp(14),
        borderRadius: Radius.round,
        borderWidth: 2.5,
        borderColor: Colors.primary,
    },
    driverInfo: {
        flex: 1,
        marginLeft: wp(3),
    },
    driverName: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
        marginBottom: hp(0.3),
    },
    driverMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        marginBottom: hp(0.5),
    },
    driverRating: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },
    driverDot: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
    },
    driverTrips: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    plateBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        backgroundColor: "#EEF0FF",
        alignSelf: "flex-start",
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.3),
        borderRadius: Radius.xs,
    },
    plateText: {
        fontSize: hp(1.3),
        fontWeight: "700",
        color: Colors.primary,
    },
    driverActions: {
        flexDirection: "row",
        gap: wp(2),
    },
    actionBtn: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },

    // Car pill
    carPill: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "center",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.round,
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.6),
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    carPillImage: {
        width: wp(12),
        height: hp(3),
        resizeMode: "contain",
    },
    carPillText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },

    // Route card
    routeCard: {
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(4),
        marginBottom: hp(1.5),
    },
    routeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    routeDot: {
        width: wp(3),
        height: wp(3),
        borderRadius: Radius.round,
    },
    routeTextWrap: {
        flex: 1,
    },
    routeLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },
    routeValue: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.black,
    },
    routeDividerLine: {
        width: 2,
        height: hp(2),
        backgroundColor: Colors.border,
        marginLeft: wp(1.3),
        marginVertical: hp(0.4),
    },

    // Fare row
    fareRow: {
        flexDirection: "row",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(4),
        marginBottom: hp(2),
    },
    fareItem: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2.5),
    },
    fareDivider: {
        width: 1,
        backgroundColor: Colors.border,
        marginHorizontal: wp(3),
    },
    fareTexts: {
        gap: hp(0.2),
    },
    fareLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },
    fareValue: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
    },

    // Cancel
    cancelBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        borderWidth: 1.5,
        borderColor: Colors.error,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.6),
        marginBottom: hp(1),
    },
    cancelBtnText: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.error,
    },
});

// ── Cancelled styles ──────────────────────────────────────────────────────────
const cancelStyles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    card: {
        width: wp(85),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(7),
        alignItems: "center",
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 12,
    },
    iconWrap: {
        marginBottom: hp(2),
    },
    title: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
        marginBottom: hp(1),
    },
    sub: {
        fontSize: FontSize.sm,
        color: Colors.textLight,
        textAlign: "center",
        fontWeight: "500",
        marginBottom: hp(3),
        lineHeight: hp(2.8),
    },
    retryBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        backgroundColor: Colors.black,
        paddingHorizontal: wp(8),
        paddingVertical: hp(1.8),
        borderRadius: Radius.xl,
    },
    retryText: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.white,
    },
});