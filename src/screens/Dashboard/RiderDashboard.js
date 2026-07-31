import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Switch,
    Animated,
    Dimensions,
    Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import { useDispatch, useSelector } from "react-redux";
import { socket } from "../../socket/socket";
import * as Location from "expo-location";
import { setRideRequest } from "../../redux/slices/Ride/Rideslce";
import { driverhistory } from "../../redux/actions/Ride/Rideaction";
import { showSuccessToast } from "../../utils/Toast";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ── Mock Data ────────────────────────────────────────────────────────────────
const RIDER = {
    name: "Arjun Mehta",
    rating: 4.92,
    totalTrips: 1240,
    plate: "MH 02 AB 1234",
    car: "Toyota Camry",
    todayEarnings: "MXN 850",
    weekEarnings: "MXN 4,200",
    todayTrips: 7,
    hoursOnline: "5h 30m",
    acceptanceRate: "94%",
};

const RECENT_TRIPS = [
    {
        id: "1",
        time: "10:30 AM",
        pickup: "Bhimnagar, Mumbai",
        destination: "Gate Way of India",
        earned: "MXN 110",
        duration: "22 min",
        status: "completed",
    },
    {
        id: "2",
        time: "8:45 AM",
        pickup: "Mumbai Airport T2",
        destination: "Bandra Kurla Complex",
        earned: "MXN 210",
        duration: "35 min",
        status: "completed",
    },
    {
        id: "3",
        time: "7:10 AM",
        pickup: "Juhu Beach",
        destination: "Powai Lake",
        earned: "MXN 110",
        duration: "28 min",
        status: "completed",
    },
];

export default function RiderDashboardScreen({ navigation, onLogout }) {
    const dispatch=useDispatch()
    const{user,driver}=useSelector((state)=>state.auth)
    const {currentRide, driverridehistory}=useSelector((state)=>state.Ride) 
    const insets = useSafeAreaInsets();
    const [isOnline, setIsOnline] = useState(false);
    const toggleAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // active statuses that should show the banner
    const ACTIVE_STATUSES = ["pending", "accepted", "arrived", "started"];
    const rideStatus = currentRide?.ride?.rideStatus || currentRide?.rideStatus;
    const hasActiveRide = currentRide && ACTIVE_STATUSES.includes(rideStatus);

    // Online dot pulse
    useEffect(() => {
        if (isOnline) {
            const pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.4, duration: 800, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
                ])
            );
            pulse.start();
            return () => pulse.stop();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isOnline]);
    useEffect(()=>{
        socket.connect()
        socket.emit("join-driver",{
            userId:user?._id,
        })

         socket.on("new-ride-request", (ride) => {
            console.log("current-riderequest",ride)
            dispatch(setRideRequest(ride))
            navigation.navigate("RideReuest");
   });

   return () => {
      socket.off("new-ride-request");
   };
    },[])

    // Fetch driver ride history on mount
    useEffect(()=>{
        if(user?._id){
            dispatch(driverhistory(user?._id));
            showSuccessToast("driver history fetach successfully")

        }
    },[user?._id])

    const handleToggle = async () => {
        Animated.spring(toggleAnim, {
            toValue: isOnline ? 0 : 1,
            tension: 80,
            friction: 8,
            useNativeDriver: false,
        }).start();
        const { status } = await Location.requestForegroundPermissionsAsync();
          const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High
});
        setIsOnline((prev) => !prev);
        if(isOnline == true){
        socket.emit('driver-location',{
            userId:user?._id,
            currentLocation:{
                lat:location.coords.latitude,
                lng:location.coords.longitude,
            }
        

        })
    }
      
    };

    const bgColor = toggleAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["#F4F5FC", Colors.primary],
    });

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: () => onLogout?.(),
                },
            ]
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + hp(12) }}
            >
                {/* ── Header ──────────────────────────────────────── */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.greeting}>
                            {isOnline ? "You're Online 🟢" : "You're Offline"}
                        </Text>
                        <Text style={styles.headerTitle}>Hey, {RIDER.name.split(" ")[0]}!</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity style={styles.notifBtn}>
                            <Ionicons name="notifications-outline" size={wp(5.5)} color={Colors.black} />
                            <View style={styles.notifDot} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                            <Ionicons name="log-out-outline" size={wp(5.5)} color={Colors.error} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Active / Pending Ride Banner ─────────────────── */}
                {hasActiveRide && (
                    <TouchableOpacity
                        style={styles.activeRideBanner}
                        activeOpacity={0.85}
                        onPress={() => {
                            if (rideStatus === "accepted" || rideStatus === "arrived" || rideStatus === "started") {
                                navigation?.navigate("RiderNavigation");
                            } else {
                                navigation?.navigate("RideReuest");
                            }
                        }}
                    >
                        <View style={styles.activeRideBannerLeft}>
                            <Ionicons name="car-sport" size={wp(6)} color={Colors.white} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.activeRideBannerTitle}>
                                    {rideStatus === "accepted" || rideStatus === "arrived" || rideStatus === "started"
                                        ? "Active Trip in Progress"
                                        : "Pending Ride Request"}
                                </Text>
                                <Text style={styles.activeRideBannerSub}>
                                    Tap to return to {rideStatus === "accepted" || rideStatus === "arrived" || rideStatus === "started"
                                        ? "navigation screen"
                                        : "request details"}
                                </Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={wp(5)} color={Colors.white} />
                    </TouchableOpacity>
                )}

                {/* ── Map Preview Card ─────────────────────────────── */}
                <View style={styles.mapCard}>
                    <Image
                        source={Images.mapBackground}
                        style={styles.mapImage}
                        resizeMode="cover"
                    />
                    {/* Overlay */}
                    <View style={styles.mapOverlay} />

                    {/* Online Status pill on map */}
                    <View style={[styles.statusPill, isOnline && styles.statusPillOnline]}>
                        {isOnline && (
                            <Animated.View
                                style={[styles.statusDot, { transform: [{ scale: pulseAnim }] }]}
                            />
                        )}
                        <Text style={[styles.statusPillText, isOnline && styles.statusPillTextOnline]}>
                            {isOnline ? "Waiting for requests..." : "Go online to start"}
                        </Text>
                    </View>

                    {/* Car on map */}
                    <Image source={Images.carBlack} style={styles.carOnMap} resizeMode="contain" />
                </View>

                {/* ── Online Toggle ─────────────────────────────────── */}
                <Animated.View style={[styles.toggleCard, { backgroundColor: bgColor }]}>
                    <View style={styles.toggleLeft}>
                        <Ionicons
                            name={isOnline ? "radio-button-on" : "radio-button-off"}
                            size={wp(6)}
                            color={isOnline ? Colors.white : Colors.textLight}
                        />
                        <View>
                            <Text style={[styles.toggleTitle, isOnline && styles.toggleTitleOnline]}>
                                {isOnline ? "Online" : "Offline"}
                            </Text>
                            <Text style={[styles.toggleSub, isOnline && styles.toggleSubOnline]}>
                                {isOnline ? "You can receive ride requests" : "Tap to go online"}
                            </Text>
                        </View>
                    </View>
                    <Switch
                        value={isOnline}
                        onValueChange={handleToggle}
                        trackColor={{ false: Colors.border, true: "rgba(255,255,255,0.35)" }}
                        thumbColor={isOnline ? Colors.white : Colors.white}
                        ios_backgroundColor={Colors.border}
                        style={{ transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }] }}
                    />
                </Animated.View>

                {/* ── Today's Earnings Card ─────────────────────────── */}
                <View style={styles.earningsCard}>
                    <View style={styles.earningsTop}>
                        <View>
                            <Text style={styles.earningsLabel}>Today's Earnings</Text>
                            <Text style={styles.earningsValue}>{RIDER.todayEarnings}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.historyBtn}
                            onPress={() => navigation?.navigate("RiderHistory")}
                        >
                            <Text style={styles.historyBtnText}>Full History</Text>
                            <Ionicons name="chevron-forward" size={wp(4)} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>

                    {/* Stats row */}
                    <View style={styles.statsRow}>
                        <StatBox
                            icon="car-outline"
                            label="Trips"
                            value={RIDER.todayTrips}
                            color="#EEF0FF"
                            iconColor={Colors.primary}
                        />
                        <StatBox
                            icon="time-outline"
                            label="Online"
                            value={RIDER.hoursOnline}
                            color="#E6F9EE"
                            iconColor={Colors.success}
                        />
                        <StatBox
                            icon="checkmark-circle-outline"
                            label="Acceptance"
                            value={RIDER.acceptanceRate}
                            color="#FFF8E6"
                            iconColor="#F59E0B"
                        />
                    </View>
                </View>

                {/* ── Rider Profile Card ───────────────────────────── */}
                <View style={styles.profileCard}>
                    <Image source={Images.profilePic} style={styles.profileAvatar} />
                    <View style={styles.profileInfo}>
                        <Text style={styles.profileName}>{RIDER.name}</Text>
                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                            <Text style={styles.profileRating}>{RIDER.rating}</Text>
                            <Text style={styles.profileDot}>·</Text>
                            <Text style={styles.profileTrips}>{RIDER.totalTrips} trips</Text>
                        </View>
                        <View style={styles.plateBadge}>
                            <Ionicons name="car-outline" size={wp(3.5)} color={Colors.primary} />
                            <Text style={styles.plateText}>{RIDER.plate} · {RIDER.car}</Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.editBtn}>
                        <Ionicons name="create-outline" size={wp(5)} color={Colors.primary} />
                    </TouchableOpacity>
                </View>

                {/* ── Week Earnings Banner ─────────────────────────── */}
                <View style={styles.weekBanner}>
                    <View style={styles.weekLeft}>
                        <View style={styles.weekIconWrap}>
                            <Ionicons name="trending-up" size={wp(6)} color={Colors.white} />
                        </View>
                        <View>
                            <Text style={styles.weekLabel}>This Week</Text>
                            <Text style={styles.weekValue}>{RIDER.weekEarnings}</Text>
                        </View>
                    </View>
                    <View style={styles.weekRight}>
                        <Ionicons name="arrow-up" size={wp(4)} color={Colors.white} />
                        <Text style={styles.weekGrowth}>+12%</Text>
                    </View>
                </View>

                {/* ── Recent Trips ─────────────────────────────────── */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Trips</Text>
                    <TouchableOpacity onPress={() => navigation?.navigate("RiderHistory")}>
                        <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                </View>

                {driverridehistory && driverridehistory.length > 0 ? (
                    driverridehistory.slice(0, 3).map((trip, idx) => (
                        <View key={trip._id || idx} style={styles.tripCard}>
                            <View style={styles.tripLeft}>
                                <View style={styles.tripIconWrap}>
                                    <Ionicons name="car-sport-outline" size={wp(5)} color={Colors.primary} />
                                </View>
                                <View style={styles.tripInfo}>
                                    <Text style={styles.tripTime}>
                                        {trip.createdAt ? new Date(trip.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '—'}
                                    </Text>
                                    <View style={styles.tripRoute}>
                                        <View style={[styles.tripDot, { backgroundColor: Colors.primary }]} />
                                        <Text style={styles.tripAddress} numberOfLines={1}>{trip.pickupLocation || '—'}</Text>
                                    </View>
                                    <View style={styles.tripLine} />
                                    <View style={styles.tripRoute}>
                                        <View style={[styles.tripDot, { backgroundColor: Colors.black }]} />
                                        <Text style={styles.tripAddress} numberOfLines={1}>{trip.destination || '—'}</Text>
                                    </View>
                                </View>
                            </View>
                            <View style={styles.tripRight}>
                                <Text style={styles.tripEarned}>MXN {trip.fare || 0}</Text>
                                <Text style={styles.tripDuration}>{trip.duration ? `${trip.duration} min` : '—'}</Text>
                            </View>
                        </View>
                    ))
                ) : RECENT_TRIPS.map((trip, idx) => (
                    <View key={trip.id} style={styles.tripCard}>
                        <View style={styles.tripLeft}>
                            <View style={styles.tripIconWrap}>
                                <Ionicons name="car-sport-outline" size={wp(5)} color={Colors.primary} />
                            </View>
                            <View style={styles.tripInfo}>
                                <Text style={styles.tripTime}>{trip.time}</Text>
                                <View style={styles.tripRoute}>
                                    <View style={[styles.tripDot, { backgroundColor: Colors.primary }]} />
                                    <Text style={styles.tripAddress} numberOfLines={1}>{trip.pickup}</Text>
                                </View>
                                <View style={styles.tripLine} />
                                <View style={styles.tripRoute}>
                                    <View style={[styles.tripDot, { backgroundColor: Colors.black }]} />
                                    <Text style={styles.tripAddress} numberOfLines={1}>{trip.destination}</Text>
                                </View>
                            </View>
                        </View>
                        <View style={styles.tripRight}>
                            <Text style={styles.tripEarned}>{trip.earned}</Text>
                            <Text style={styles.tripDuration}>{trip.duration}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

// ── Stat Box Component ────────────────────────────────────────────────────────
function StatBox({ icon, label, value, color, iconColor }) {
    return (
        <View style={[styles.statBox, { backgroundColor: color }]}>
            <Ionicons name={icon} size={wp(5)} color={iconColor} />
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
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
    },
    headerLeft: { gap: hp(0.3) },
    greeting: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.textLight,
    },
    headerTitle: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
    },
    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
    },
    notifBtn: {
        width: wp(11),
        height: wp(11),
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
    logoutBtn: {
        width: wp(11),
        height: wp(11),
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
    notifDot: {
        position: "absolute",
        top: wp(2.5),
        right: wp(2.5),
        width: wp(2.5),
        height: wp(2.5),
        borderRadius: Radius.round,
        backgroundColor: Colors.error,
        borderWidth: 1.5,
        borderColor: Colors.white,
    },

    // Map Card
    mapCard: {
        marginHorizontal: wp(4),
        height: hp(22),
        borderRadius: Radius.xl,
        overflow: "hidden",
        marginBottom: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    mapImage: {
        width: "100%",
        height: "100%",
    },
    mapOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.15)",
    },
    statusPill: {
        position: "absolute",
        top: hp(1.5),
        alignSelf: "center",
        left: wp(4),
        right: wp(4),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        backgroundColor: "rgba(255,255,255,0.92)",
        paddingVertical: hp(1),
        borderRadius: Radius.round,
    },
    statusPillOnline: {
        backgroundColor: Colors.primary,
    },
    statusDot: {
        width: wp(2.5),
        height: wp(2.5),
        borderRadius: Radius.round,
        backgroundColor: Colors.white,
    },
    statusPillText: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.textLight,
    },
    statusPillTextOnline: {
        color: Colors.white,
    },
    carOnMap: {
        position: "absolute",
        bottom: hp(2),
        alignSelf: "center",
        width: wp(28),
        height: hp(7),
    },

    // Toggle Card
    toggleCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: wp(4),
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(2),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    toggleLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    toggleTitle: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    toggleTitleOnline: { color: Colors.white },
    toggleSub: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.2),
    },
    toggleSubOnline: { color: "rgba(255,255,255,0.75)" },

    // Earnings Card
    earningsCard: {
        marginHorizontal: wp(4),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    earningsTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: hp(2),
    },
    earningsLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    earningsValue: {
        fontSize: FontSize.xxl,
        fontWeight: "900",
        color: Colors.black,
        marginTop: hp(0.3),
    },
    historyBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        backgroundColor: "#EEF0FF",
        paddingHorizontal: wp(3),
        paddingVertical: hp(0.8),
        borderRadius: Radius.round,
    },
    historyBtnText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.primary,
    },
    statsRow: {
        flexDirection: "row",
        gap: wp(2),
    },
    statBox: {
        flex: 1,
        borderRadius: Radius.lg,
        padding: wp(3),
        alignItems: "center",
        gap: hp(0.4),
    },
    statValue: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.black,
    },
    statLabel: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "600",
    },

    // Profile Card
    profileCard: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: wp(4),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    profileAvatar: {
        width: wp(15),
        height: wp(15),
        borderRadius: Radius.round,
        borderWidth: 2.5,
        borderColor: Colors.primary,
    },
    profileInfo: {
        flex: 1,
        marginLeft: wp(3),
        gap: hp(0.4),
    },
    profileName: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1), 
    },
    profileRating: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },
    profileDot: { color: Colors.textLight },
    profileTrips: {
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
        paddingHorizontal: wp(2.5),
        paddingVertical: hp(0.4),
        borderRadius: Radius.xs,
    },
    plateText: {
        fontSize: hp(1.3),
        fontWeight: "700",
        color: Colors.primary,
    },
    editBtn: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },

    // Week Banner
    weekBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: wp(4),
        backgroundColor: Colors.black,
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(2),
    },
    weekLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
    },
    weekIconWrap: {
        width: wp(11),
        height: wp(11),
        borderRadius: Radius.round,
        backgroundColor: "rgba(255,255,255,0.15)",
        justifyContent: "center",
        alignItems: "center",
    },
    weekLabel: {
        fontSize: FontSize.xs,
        color: "rgba(255,255,255,0.6)",
        fontWeight: "600",
    },
    weekValue: {
        fontSize: FontSize.lg,
        fontWeight: "900",
        color: Colors.white,
    },
    weekRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        backgroundColor: "rgba(255,255,255,0.1)",
        paddingHorizontal: wp(3),
        paddingVertical: hp(0.6),
        borderRadius: Radius.round,
    },
    weekGrowth: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.success,
    },

    // Section Header
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: wp(5),
        marginBottom: hp(1.5),
    },
    sectionTitle: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },
    seeAll: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Trip Card
    tripCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: wp(4),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(1.5),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    tripLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        flex: 1,
    },
    tripIconWrap: {
        width: wp(11),
        height: wp(11),
        borderRadius: Radius.lg,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },
    tripInfo: { flex: 1 },
    tripTime: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
        marginBottom: hp(0.5),
    },
    tripRoute: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
    },
    tripDot: {
        width: wp(2),
        height: wp(2),
        borderRadius: Radius.round,
    },
    tripLine: {
        width: 1.5,
        height: hp(1),
        backgroundColor: Colors.border,
        marginLeft: wp(0.8),
        marginVertical: hp(0.2),
    },
    tripAddress: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: Colors.text,
        flex: 1,
    },
    tripRight: { alignItems: "flex-end", gap: hp(0.3) },
    tripEarned: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.black,
    },
    tripDuration: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },

    // Active Ride Banner
    activeRideBanner: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: Colors.primary,
        marginHorizontal: wp(5),
        marginBottom: hp(2),
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        borderRadius: Radius.lg,
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    activeRideBannerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(3),
        flex: 1,
    },
    activeRideBannerTitle: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.white,
    },
    activeRideBannerSub: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: "rgba(255,255,255,0.85)",
    },
});