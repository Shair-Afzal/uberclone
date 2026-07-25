import React, { useState, useEffect, useRef } from "react";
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
import { useSelector,useDispatch } from "react-redux";
import { Acceptridereques,CancelRiderequest } from "../../redux/actions/Ride/Rideaction";
import { showErrorToast, showSuccessToast } from "../../utils/Toast";



const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TIMER_SECONDS = 20;

// ── Mock incoming request data ───────────────────────────────────────────────
const REQUEST = {
    userName: "Amir Khan",
    userRating: 4.8,
    totalRides: 24,
    pickup: "Bhimnagar, Mumbai, Maharashtra",
    destination: "Gate Way of India, Colaba",
    distance: "8.4 km",
    duration: "22 min",
    fare: "MXN 110",
    rideType: "Caber Black",
    paymentMethod: "Cash",
    pickupDistance: "1.2 km away",
};

export default function RideRequestScreen({ navigation }) {
    const dispatch=useDispatch()
    const {currentRide}=useSelector(state=>state.Ride)
    const {user}=useSelector(state=>state.auth)
    const insets = useSafeAreaInsets();
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
    const [accepted, setAccepted] = useState(false);
    const [rejected, setRejected] = useState(false);

    // Animated timer bar
    const timerAnim = useRef(new Animated.Value(1)).current;
    // Slide up animation for card
    const slideAnim = useRef(new Animated.Value(300)).current;
    // Pulse animation for incoming badge
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Slide card up on mount
        Animated.spring(slideAnim, {
            toValue: 0,
            tension: 60,
            friction: 10,
            useNativeDriver: true,
        }).start();

        // Timer bar shrink
        Animated.timing(timerAnim, {
            toValue: 0,
            duration: TIMER_SECONDS * 1000,
            useNativeDriver: false,
        }).start();

        // Pulse badge
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            ])
        );
        pulse.start();

        // Countdown timer
        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setRejected(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            clearInterval(interval);
            pulse.stop();
        };
    }, []);

    const handleAccept = async() => {
        console.log("pressed")
        try{
            
        
        const res=await dispatch(Acceptridereques({rideId:currentRide?._id,driverId:user?._id})).unwrap()
        console.log(res)
        showSuccessToast("Ride is accepted")
        setAccepted(true);
        return res;
        
        
        }catch(err){
            console.log(err)
            showErrorToast(err||"error in accepting ride")
        }
        // navigation.navigate("RiderNavigation", { request: REQUEST });
    };

    const handleReject = async () => {
        try{
        
            const res=await dispatch(CancelRiderequest({userId:user?._id,rideId:currentRide?._id,reason:'to far'})).unwrap()
              Alert.alert(
            "Reject Ride?",
            "Are you sure you want to reject this ride request?",
            [
                { text: "Keep", style: "cancel" },
                {
                    text: "Reject",
                    style: "destructive",
                    onPress: () => setRejected(true),
                },
            ]
        );
        return res;

        }catch(err){
            console.log(err)
            showErrorToast(err)
        }


      
    };

    // ── Accepted State ───────────────────────────────────────────────────────
    if (accepted) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <Image source={Images.mapBackground} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <View style={styles.overlay} />
                <View style={styles.resultCard}>
                    <View style={[styles.resultIconWrap, { backgroundColor: "#E6F9EE" }]}>
                        <Ionicons name="checkmark-circle" size={wp(18)} color={Colors.success} />
                    </View>
                    <Text style={styles.resultTitle}>Ride Accepted!</Text>
                    <Text style={styles.resultSub}>
                        Head to pickup point{"\n"}
                        <Text style={styles.resultHighlight}>{REQUEST.pickup}</Text>
                    </Text>

                    {/* Mini route */}
                    <View style={styles.resultRoute}>
                        <View style={styles.resultRouteRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                            <Text style={styles.resultRouteText} numberOfLines={1}>{REQUEST.pickup}</Text>
                        </View>
                        <View style={styles.resultRouteLine} />
                        <View style={styles.resultRouteRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                            <Text style={styles.resultRouteText} numberOfLines={1}>{REQUEST.destination}</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.resultBtn}
                        activeOpacity={0.85}
                        onPress={() => navigation?.navigate("RiderNavigation")}
                    >
                        <Ionicons name="navigate" size={wp(5)} color={Colors.white} />
                        <Text style={styles.resultBtnText}>Start Navigation</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // ── Rejected / Timeout State ─────────────────────────────────────────────
    if (rejected) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <Image source={Images.mapBackground} style={StyleSheet.absoluteFill} resizeMode="cover" />
                <View style={styles.overlay} />
                <View style={styles.resultCard}>
                    <View style={[styles.resultIconWrap, { backgroundColor: "#FFE5E5" }]}>
                        <Ionicons name="close-circle" size={wp(18)} color={Colors.error} />
                    </View>
                    <Text style={styles.resultTitle}>
                        {timeLeft === 0 ? "Request Expired" : "Ride Rejected"}
                    </Text>
                    <Text style={styles.resultSub}>
                        {timeLeft === 0
                            ? "You didn't respond in time.\nWaiting for next request..."
                            : "You rejected this ride.\nNext request coming soon..."}
                    </Text>
                    <TouchableOpacity
                        style={[styles.resultBtn, { backgroundColor: Colors.black }]}
                        activeOpacity={0.85}
                        onPress={() => navigation?.goBack()}
                    >
                        <Ionicons name="arrow-back" size={wp(5)} color={Colors.white} />
                        <Text style={styles.resultBtnText}>Back to Dashboard</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // ── Incoming Request UI ──────────────────────────────────────────────────
    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Map Background */}
            {/* <Image
                source={Images.mapBackground}
                style={styles.mapBg}
                resizeMode="cover"
            /> */}
              <MapView
      style={styles.mapBg}
      initialRegion={{
        latitude: 31.5204,
        longitude: 74.3587,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      />

            {/* Incoming badge */}
            <Animated.View
                style={[
                    styles.incomingBadge,
                    { top: insets.top + hp(2), transform: [{ scale: pulseAnim }] },
                ]}
            >
                <Ionicons name="notifications" size={wp(4.5)} color={Colors.white} />
                <Text style={styles.incomingText}>New Ride Request!</Text>
            </Animated.View>

            {/* Timer circle */}
            <View style={styles.timerCircle}>
                <Text style={styles.timerNumber}>{timeLeft}</Text>
                <Text style={styles.timerSec}>sec</Text>
            </View>

            {/* ── Request Card ─────────────────────────────────────── */}
            <Animated.View
                style={[
                    styles.requestCard,
                    { paddingBottom: insets.bottom + hp(2) },
                    { transform: [{ translateY: slideAnim }] },
                ]}
            >
                {/* Timer bar */}
                <View style={styles.timerBarBg}>
                    <Animated.View
                        style={[
                            styles.timerBarFill,
                            {
                                width: timerAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ["0%", "100%"],
                                }),
                            },
                        ]}
                    />
                </View>

                {/* Drag handle */}
                <View style={styles.dragHandle} />

                {/* User info */}
                <View style={styles.userRow}>
                    <Image source={Images.profilePic} style={styles.userAvatar} />
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{REQUEST.userName}</Text>
                        <View style={styles.userMeta}>
                            <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                            <Text style={styles.userRating}>{REQUEST.userRating}</Text>
                            <Text style={styles.userDot}>·</Text>
                            <Text style={styles.userTrips}>{REQUEST.totalRides} rides</Text>
                        </View>
                    </View>
                    <View style={styles.fareTag}>
                        <Text style={styles.fareTagText}>{currentRide?.fare||0}</Text>
                        <Text style={styles.fareTagPayment}>{currentRide?.paymentMethod||"wrong"}</Text>
                    </View>
                </View>

                {/* Route card */}
                <View style={styles.routeCard}>
                    <View style={styles.routeRow}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                        <View style={styles.routeTexts}>
                            <Text style={styles.routeLabel}>Pickup</Text>
                            <Text style={styles.routeValue} numberOfLines={1}>{currentRide?.pickupLocation||0}</Text>
                        </View>
                    </View>
                    <View style={styles.routeInnerLine} />
                    <View style={styles.routeRow}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                        <View style={styles.routeTexts}>
                            <Text style={styles.routeLabel}>Drop-off</Text>
                            <Text style={styles.routeValue} numberOfLines={1}>{currentRide?.destination||0}</Text>
                        </View>
                    </View>
                </View>

                {/* Trip details chips */}
                <View style={styles.chipsRow}>
                    <View style={styles.chip}>
                        <Ionicons name="navigate-outline" size={wp(4)} color={Colors.primary} />
                        <Text style={styles.chipText}>{currentRide?.distance||0}</Text>
                    </View>
                    <View style={styles.chip}>
                        <Ionicons name="time-outline" size={wp(4)} color={Colors.primary} />
                        <Text style={styles.chipText}>{currentRide?.duration||0}</Text>
                    </View>
                    <View style={styles.chip}>
                        <Ionicons name="location-outline" size={wp(4)} color={Colors.primary} />
                        <Text style={styles.chipText}>{REQUEST.pickupDistance}</Text>
                    </View>
                </View>

                {/* Ride type */}
                <View style={styles.rideTypePill}>
                    <Image source={Images.carBlack} style={styles.rideTypeCar} />
                    <Text style={styles.rideTypeText}>{currentRide?.rideType||"car"}</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={styles.rejectBtn}
                        activeOpacity={0.85}
                        onPress={handleReject}
                    >
                        <Ionicons name="close" size={wp(6)} color={Colors.error} />
                        <Text style={styles.rejectText}>Reject</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.acceptBtn}
                        activeOpacity={0.85}
                        onPress={handleAccept}
                    >
                        <Ionicons name="checkmark" size={wp(6)} color={Colors.white} />
                        <Text style={styles.acceptText}>Accept</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.45)",
    },
    mapBg: {
        position: "absolute",
        width: "100%",
        height: "55%",
        top: 0,
    },

    // Incoming badge
    incomingBadge: {
        position: "absolute",
        alignSelf: "center",
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        backgroundColor: Colors.primary,
        paddingHorizontal: wp(5),
        paddingVertical: hp(1),
        borderRadius: Radius.round,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 10,
    },
    incomingText: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.white,
    },

    // Timer circle
    timerCircle: {
        position: "absolute",
        top: "28%",
        alignSelf: "center",
        width: wp(18),
        height: wp(18),
        borderRadius: Radius.round,
        backgroundColor: Colors.white,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 10,
        borderWidth: 3,
        borderColor: Colors.primary,
    },
    timerNumber: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.primary,
        lineHeight: hp(3.5),
    },
    timerSec: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },

    // Request Card
    requestCard: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: wp(5),
        paddingTop: hp(1),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
        elevation: 24,
    },
    timerBarBg: {
        height: hp(0.5),
        backgroundColor: Colors.border,
        borderRadius: Radius.round,
        overflow: "hidden",
        marginBottom: hp(1.5),
    },
    timerBarFill: {
        height: "100%",
        backgroundColor: Colors.primary,
        borderRadius: Radius.round,
    },
    dragHandle: {
        width: wp(10),
        height: hp(0.5),
        backgroundColor: Colors.border,
        borderRadius: Radius.round,
        alignSelf: "center",
        marginBottom: hp(2),
    },

    // User row
    userRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        marginBottom: hp(2),
    },
    userAvatar: {
        width: wp(14),
        height: wp(14),
        borderRadius: Radius.round,
        borderWidth: 2.5,
        borderColor: Colors.primary,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
        marginBottom: hp(0.3),
    },
    userMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
    },
    userRating: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },
    userDot: {
        color: Colors.textLight,
    },
    userTrips: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    fareTag: {
        backgroundColor: "#EEF0FF",
        borderRadius: Radius.lg,
        paddingHorizontal: wp(3),
        paddingVertical: hp(0.8),
        alignItems: "center",
    },
    fareTagText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.primary,
    },
    fareTagPayment: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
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
        width: wp(2.8),
        height: wp(2.8),
        borderRadius: Radius.round,
    },
    routeTexts: {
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
    routeInnerLine: {
        width: 2,
        height: hp(2),
        backgroundColor: Colors.border,
        marginLeft: wp(1.2),
        marginVertical: hp(0.4),
    },

    // Chips
    chipsRow: {
        flexDirection: "row",
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    chip: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(1.5),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        paddingVertical: hp(1),
    },
    chipText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },

    // Ride type pill
    rideTypePill: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "center",
        gap: wp(2),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.round,
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.6),
        marginBottom: hp(2),
    },
    rideTypeCar: {
        width: wp(10),
        height: hp(3),
        resizeMode: "contain",
    },
    rideTypeText: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.black,
    },

    // Action buttons
    actionRow: {
        flexDirection: "row",
        gap: wp(3),
    },
    rejectBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        borderWidth: 2,
        borderColor: Colors.error,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
    },
    rejectText: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.error,
    },
    acceptBtn: {
        flex: 2,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        backgroundColor: Colors.primary,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 8,
    },
    acceptText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },

    // Result states
    resultCard: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        top: "25%",
        backgroundColor: Colors.white,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        padding: wp(7),
        alignItems: "center",
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
        elevation: 20,
    },
    resultIconWrap: {
        width: wp(28),
        height: wp(28),
        borderRadius: Radius.round,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: hp(2),
    },
    resultTitle: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
        marginBottom: hp(1),
    },
    resultSub: {
        fontSize: FontSize.sm,
        color: Colors.textLight,
        fontWeight: "500",
        textAlign: "center",
        lineHeight: hp(3),
        marginBottom: hp(2),
    },
    resultHighlight: {
        color: Colors.primary,
        fontWeight: "700",
    },
    resultRoute: {
        width: "100%",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(4),
        marginBottom: hp(3),
    },
    resultRouteRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    resultRouteLine: {
        width: 2,
        height: hp(2),
        backgroundColor: Colors.border,
        marginLeft: wp(1.2),
        marginVertical: hp(0.4),
    },
    resultRouteText: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: Colors.black,
        flex: 1,
    },
    resultBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        width: "100%",
        backgroundColor: Colors.primary,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.8),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 8,
    },
    resultBtnText: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },
});
