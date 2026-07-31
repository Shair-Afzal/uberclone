import React, { useState, useEffect, useRef } from "react";
import {
    View, Text, StyleSheet, Image, TouchableOpacity,
    Alert, Dimensions, Animated, ActivityIndicator, TextInput,
    KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker,Polyline } from "react-native-maps";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import { socket } from "../../socket/socket";
import { useDispatch, useSelector } from "react-redux";
import { setRideRequest, clearRideRequest } from "../../redux/slices/Ride/Rideslce";
import { CancelRiderequest } from "../../redux/actions/Ride/Rideaction";
import { showErrorToast, showSuccessToast } from "../../utils/Toast";


const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const TIMER_SECONDS = 30;

const PHASE = {
    FINDING:   "finding",
    REQUEST:   "request",
    CONFIRMED: "confirmed",
    CANCELLED: "cancelled",
};

const MOCK_DRIVER = {
    name: "Arjun Mehta",
    rating: 4.92,
    trips: 1240,
    plate: "LHR-2344",
    car: "Toyota Camry",
    etaMinutes: 5,
    phone: "+92 300 1234567",
};

export default function RideScreen({ navigation, route }) {
    const dispatch=useDispatch()
    const insets = useSafeAreaInsets();
    const params = route?.params || {};
    const pickup = params.pickup || { name: "Pickup", latitude: 31.5204, longitude: 74.3587 };
    const destination = params.destination || { name: "Destination", latitude: 31.5404, longitude: 74.3787 };
    const ridePayload = params.ridePayload || {};
    const cordinate=params.cordinate
    const {Ride,loading,currentRide}=useSelector(state=>state.Ride)
    const {user}=useSelector(state=>state.auth)
  

    const [phase, setPhase] = useState(PHASE.FINDING);
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
    const [requestCount, setRequestCount] = useState(1);
    // Countdown for driver arrival (after confirmed)
    const [etaLeft, setEtaLeft] = useState(MOCK_DRIVER.etaMinutes * 60);

    // Rating & feedback state
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submittingRating, setSubmittingRating] = useState(false);

    const spinAnim  = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const timerAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(400)).current;
    const timerInterval = useRef(null);
    const etaInterval  =  useRef(null);

    // ── Finding phase: spin + auto-find ─────────────────────────────────────
    useEffect(() => {
        if (phase !== PHASE.FINDING) return;
        const spinLoop = Animated.loop(
            Animated.timing(spinAnim, { toValue: 1, duration: 1200, useNativeDriver: true })
        );
        spinLoop.start();
        const t = setTimeout(() => {
            spinLoop.stop();
            spinAnim.setValue(0);
            showDriverRequest();
        }, 2500);
        return () => { clearTimeout(t); spinLoop.stop(); };
    }, [phase, requestCount]);

    // ── Request phase: pulse ─────────────────────────────────────────────────
    useEffect(() => {
        if (phase !== PHASE.REQUEST) return;
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.2, duration: 650, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 650, useNativeDriver: true }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [phase]);

    // ── ETA countdown after confirmed ────────────────────────────────────────
    useEffect(() => {
        if (phase !== PHASE.CONFIRMED) return;
        etaInterval.current = setInterval(() => {
            setEtaLeft(prev => {
                if (prev <= 1) { clearInterval(etaInterval.current); return 0; }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(etaInterval.current);
    }, [phase]);
    useEffect(()=>{
        socket.on("ride-accepted",(ride)=>{
            console.log("accepted data",ride)
            dispatch(setRideRequest(ride))
        })
        socket.on("ride-complete",(ride)=>{
            console.log("ride complete",ride)
            dispatch(setRideRequest(ride))

        })

    },[currentRide?.ride?.rideStatus])
    // console.log("current ride",currentRide)
    

    const showDriverRequest = () => {
        setPhase(PHASE.REQUEST);
        setTimeLeft(TIMER_SECONDS);
        slideAnim.setValue(400);
        Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 12, useNativeDriver: true }).start();
        timerAnim.setValue(1);
        Animated.timing(timerAnim, { toValue: 0, duration: TIMER_SECONDS * 1000, useNativeDriver: false }).start();
        clearInterval(timerInterval.current);
        timerInterval.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerInterval.current);
                    handleNoResponse();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleNoResponse = () => {
        if (requestCount < 2) {
            setRequestCount(c => c + 1);
            setPhase(PHASE.FINDING);
        } else {
            setPhase(PHASE.CANCELLED);
        }
    };

    const handleConfirmed = () => {
        clearInterval(timerInterval.current);
        slideAnim.setValue(400);
        setPhase(PHASE.CONFIRMED);
        Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 12, useNativeDriver: true }).start();
    };

    const handleCancel = () => {
        Alert.alert(
            "Cancel Ride?",
            "Are you sure you want to cancel?",
            [
                { text: "No", style: "cancel" },
                {
                    text: "Yes, Cancel",
                    style: "destructive",
                    onPress: async () => {
                        console.log("pressed")
                        try{
                        
                        const res=await dispatch(CancelRiderequest({userId:user?._id,rideId:currentRide?.ride?._id,reason:"tof ar"})).unwrap()
                        setPhase(PHASE.CANCELLED);
                        showSuccessToast("ride request is cancelled")
                        console.log("cancel ride request",currentRide)
                        clearInterval(timerInterval.current);
                        clearInterval(etaInterval.current);
                        return res
                        
                        }catch(err){
                            console.log(err)
                            showErrorToast(err)

                        }
                        

                    }
                }
            ]
        );
    };

    // Format seconds as mm:ss
    const formatEta = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return m > 0 ? `${m} min ${s < 10 ? "0" + s : s} sec` : `${s} sec`;
    };

    const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

    const rideStatus = currentRide?.ride?.rideStatus || currentRide?.rideStatus;

    // ── RIDE COMPLETED & RATING POPUP ─────────────────────────────────────────
    if (rideStatus === "completed") {
        const ratingLabels = ["", "1 - Poor", "2 - Fair", "3 - Good", "4 - Very Good", "5 - Excellent"];

        const handleRatingSubmit = () => {
            setSubmittingRating(true);
            try {
                if (socket) {
                    socket.emit("rate-ride", {
                        rideId: currentRide?.ride?._id || currentRide?._id,
                        rating,
                        comment,
                        userId: user?._id
                    });
                }
                showSuccessToast("Thank you for rating your ride!");
                dispatch(clearRideRequest());
                navigation.navigate("Home");
            } catch (err) {
                dispatch(clearRideRequest());
                navigation.navigate("Home");
            } finally {
                setSubmittingRating(false);
            }
        };

        const handleSkip = () => {
            dispatch(clearRideRequest());
            navigation.navigate("Home");
        };

        return (
            <KeyboardAvoidingView 
                style={styles.container} 
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <MapView 
                    style={StyleSheet.absoluteFill} 
                    region={{ 
                        latitude: pickup.latitude, 
                        longitude: pickup.longitude, 
                        latitudeDelta: 0.04, 
                        longitudeDelta: 0.04 
                    }} 
                />
                <View style={styles.overlayDark} />

                <View style={[styles.completedCard, { paddingBottom: insets.bottom + hp(2) }]}>
                    <View style={styles.dragBar} />
                    <ScrollView 
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ alignItems: "center", paddingBottom: hp(2) }}
                    >
                        <View style={styles.completedIconWrap}>
                            <Ionicons name="checkmark-circle" size={wp(16)} color="#10B981" />
                        </View>
                        <Text style={styles.completedTitle}>Ride Completed!</Text>
                        <Text style={styles.completedSub}>Hope you had a great journey 🎉</Text>

                        {/* Driver & Trip Summary */}
                        <View style={styles.completedDriverCard}>
                            <Image source={Images.profilePic} style={styles.completedDriverAvatar} />
                            <View style={styles.completedDriverInfo}>
                                <Text style={styles.completedDriverName}>
                                    {currentRide?.driver?.fullName || MOCK_DRIVER.name}
                                </Text>
                                <Text style={styles.completedFareTxt}>
                                    Total Fare: MXN {ridePayload.fare || currentRide?.ride?.fare || 650}
                                </Text>
                            </View>
                        </View>

                        {/* Rating Stars */}
                        <Text style={styles.ratingHeaderLabel}>Rate your driver</Text>
                        <View style={styles.starsRow}>
                            {[1, 2, 3, 4, 5].map(s => (
                                <TouchableOpacity 
                                    key={s} 
                                    onPress={() => setRating(s)}
                                    activeOpacity={0.7}
                                    style={{ paddingHorizontal: wp(1.5) }}
                                >
                                    <Ionicons 
                                        name={s <= rating ? "star" : "star-outline"} 
                                        size={wp(8)} 
                                        color="#F59E0B" 
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Text style={styles.ratingTextLabel}>{ratingLabels[rating] || ""}</Text>

                        {/* Comment Input */}
                        <View style={styles.commentContainer}>
                            <Text style={styles.commentLabel}>Leave a comment / review</Text>
                            <TextInput
                                style={styles.commentInput}
                                placeholder="Write a comment about your ride..."
                                placeholderTextColor="#9CA3AF"
                                multiline
                                numberOfLines={3}
                                value={comment}
                                onChangeText={setComment}
                            />
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity 
                            style={styles.submitRatingBtn} 
                            onPress={handleRatingSubmit}
                            disabled={submittingRating}
                            activeOpacity={0.85}
                        >
                            {submittingRating ? (
                                <ActivityIndicator color={Colors.white} size="small" />
                            ) : (
                                <>
                                    <Ionicons name="send-outline" size={wp(4.5)} color={Colors.white} />
                                    <Text style={styles.submitRatingBtnTxt}>Submit Feedback & Done</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Skip Button */}
                        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
                            <Text style={styles.skipBtnTxt}>Skip</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        );
    }

    // ── CANCELLED ────────────────────────────────────────────────────────────
    if (currentRide?.ride?.rideStatus === "cancelled") {
        return (
            <View style={styles.container}>
                <MapView style={StyleSheet.absoluteFill} region={{ latitude: pickup.latitude, longitude: pickup.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }} />
                <View style={styles.overlayDark} />
                <View style={[styles.resultCard, { paddingBottom: insets.bottom + hp(3) }]}>
                    <View style={[styles.resultIconWrap, { backgroundColor: "#FFE5E5" }]}>
                        <Ionicons name="close-circle" size={wp(18)} color={Colors.error} />
                    </View>
                    <Text style={styles.resultTitle}>No Driver Found</Text>
                    <Text style={styles.resultSub}>All nearby drivers are busy.{"\n"}Please try again in a moment.</Text>
                    <TouchableOpacity style={styles.resultBtn} onPress={() => { setRequestCount(1); setPhase(PHASE.FINDING); }}>
                        <Ionicons name="refresh" size={wp(5)} color={Colors.white} />
                        <Text style={styles.resultBtnText}>Try Again</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.resultBtnOutline} onPress={() => navigation.goBack()}>
                        <Text style={styles.resultBtnOutlineTxt}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // ── CONFIRMED ────────────────────────────────────────────────────────────
    if (currentRide?.ride?.rideStatus === "accepted") {
        const arrived = etaLeft === 0;
        return (
            <View style={styles.container}>
                <MapView
                    style={StyleSheet.absoluteFill}
                    region={{
                        latitude: (pickup.latitude + destination.latitude) / 2,
                        longitude: (pickup.longitude + destination.longitude) / 2,
                        latitudeDelta: Math.abs(pickup.latitude - destination.latitude) * 2.5 + 0.02,
                        longitudeDelta: Math.abs(pickup.longitude - destination.longitude) * 2.5 + 0.02,
                    }}
                >
                    <Marker
  coordinate={{
    latitude: pickup.latitude,
    longitude: pickup.longitude,
  }}
>
  <Image
    source={require("../../assets/images/user-location.png")}
    style={{
      width: 40,
      height: 40,
      resizeMode: "contain",
    }}
  />
</Marker>
                    <Marker coordinate={{ latitude: destination.latitude, longitude: destination.longitude }} title="Destination" pinColor="black"  style={{
      width: 40,
      height: 40,
      resizeMode: "contain",
    }}/>
                    <Polyline 
                    coordinates={cordinate}
                    strokeColor={Colors.primary}
                    strokeWidth={5}
                    geodesic={true}
                    />
                </MapView>

                {/* ── ETA Banner — top center ───────────────────────── */}
                <View style={[styles.etaBanner, { top: insets.top + hp(1.5) }]}>
                    <Ionicons
                        name={arrived ? "checkmark-circle" : "time-outline"}
                        size={wp(5)}
                        color={Colors.white}
                    />
                    <Text style={styles.etaBannerText}>
                        {arrived ? "Driver has arrived!" : `Driver arrives in ${formatEta(etaLeft)}`}
                    </Text>
                </View>

                {/* ── Confirmed Bottom Card ─────────────────────────── */}
                <Animated.View style={[styles.bottomCard, { paddingBottom: insets.bottom + hp(2), transform: [{ translateY: slideAnim }] }]}>
                    <View style={styles.dragBar} />

                    {/* Driver info */}
                    <View style={styles.driverCard}>
                        <Image source={Images.profilePic} style={styles.driverAvatar} />
                        <View style={styles.driverInfo}>
                            <Text style={styles.driverName}>{currentRide?.driver?.fullName}</Text>
                            <View style={styles.driverMeta}>
                                <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                                <Text style={styles.driverRating}>{MOCK_DRIVER.rating||0}</Text>
                                <Text style={styles.driverDot}>·</Text>
                                <Text style={styles.driverTrips}>{MOCK_DRIVER.trips} trips</Text>
                            </View>
                            <View style={styles.plateBadge}>
                                <Ionicons name="car-outline" size={wp(3.5)} color={Colors.primary} />
                                <Text style={styles.plateText}>{MOCK_DRIVER.plate} · {MOCK_DRIVER.car}</Text>
                            </View>
                        </View>
                        {/* Call + Chat */}
                        <View style={styles.driverActions}>
                            <TouchableOpacity style={styles.actionBtn}>
                                <Ionicons name="call" size={wp(5)} color={Colors.primary} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.actionBtn}
                                onPress={() => navigation.navigate("Chat", { userName: MOCK_DRIVER.name })}
                            >
                                <Ionicons name="chatbubble-ellipses" size={wp(5)} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Route summary */}
                    <View style={styles.routeCard}>
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                            <View style={styles.routeTexts}>
                                <Text style={styles.routeLabel}>Pickup</Text>
                                <Text style={styles.routeValue} numberOfLines={1}>{pickup.name}</Text>
                            </View>
                        </View>
                        <View style={styles.routeDivLine} />
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                            <View style={styles.routeTexts}>
                                <Text style={styles.routeLabel}>Destination</Text>
                                <Text style={styles.routeValue} numberOfLines={1}>{destination.name}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Fare row */}
                    <View style={styles.fareRow}>
                        <View style={styles.fareItem}>
                            <Ionicons name="cash-outline" size={wp(4.5)} color={Colors.primary} />
                            <View>
                                <Text style={styles.fareLabel}>Total Fare</Text>
                                <Text style={styles.fareValue}>MXN {ridePayload.fare || 650}</Text>
                            </View>
                        </View>
                        <View style={styles.fareDivider} />
                        <View style={styles.fareItem}>
                            <Ionicons name="wallet-outline" size={wp(4.5)} color={Colors.primary} />
                            <View>
                                <Text style={styles.fareLabel}>Payment</Text>
                                <Text style={styles.fareValue}>{ridePayload.paymentMethod || "Cash"}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Cancel only */}
                    <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.85}>
                        <Ionicons name="close-circle-outline" size={wp(4.5)} color={Colors.error} />
                        <Text style={styles.cancelBtnText}>Cancel Ride</Text>
                    </TouchableOpacity>

                    {/* DEV only — simulate complete */}
                    <TouchableOpacity 
                        style={[styles.devBtn, { marginTop: hp(1), backgroundColor: "#E8F5E9" }]} 
                        onPress={() => {
                            dispatch(setRideRequest({
                                ...(currentRide || {}),
                                ride: {
                                    ...(currentRide?.ride || {}),
                                    rideStatus: "completed"
                                }
                            }));
                        }}
                    >
                        <Text style={[styles.devBtnTxt, { color: "#10B981" }]}>[ DEV ] Simulate Ride Complete</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        );
    }

    // ── FINDING + REQUEST ────────────────────────────────────────────────────
    return (
        <View style={styles.container}>
            <MapView
                style={StyleSheet.absoluteFill}
                region={{ latitude: pickup.latitude, longitude: pickup.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }}
            >
                <Marker coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }} title="Pickup" pinColor={Colors.primary} />
            </MapView>

            {/* Back */}
            <TouchableOpacity style={[styles.backBtn, { top: insets.top + hp(1) }]} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
            </TouchableOpacity>

            {/* ── FINDING ──────────────────────────────────────────── */}
            {phase === PHASE.FINDING && (
                <View style={styles.findingCenter}>
                    <Animated.View style={[styles.findingRing]}>
                        <Animated.View style={{ transform: [{ rotate: spin }] }}>
                            <Ionicons name="car-sport" size={wp(12)} color={Colors.primary} />
                        </Animated.View>
                    </Animated.View>
                    <Text style={styles.findingTitle}>Finding nearby drivers...</Text>
                    <Text style={styles.findingReqNum}>Request #{requestCount}</Text>
                    <ActivityIndicator size="small" color={Colors.primary} style={{ marginTop: hp(1) }} />
                </View>
            )}

            {/* ── REQUEST ──────────────────────────────────────────── */}
            {phase === PHASE.REQUEST && (
                <Animated.View style={[styles.requestCard, { paddingBottom: insets.bottom + hp(2), transform: [{ translateY: slideAnim }] }]}>
                    {/* Timer bar */}
                    <View style={styles.timerBarBg}>
                        <Animated.View style={[styles.timerBarFill, {
                            width: timerAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] })
                        }]} />
                    </View>

                    <View style={styles.dragBar} />

                    {/* Header */}
                    <View style={styles.reqHeader}>
                        <Animated.View style={[styles.reqBadge, { transform: [{ scale: pulseAnim }] }]}>
                            <Ionicons name="person" size={wp(5)} color={Colors.white} />
                        </Animated.View>
                        <View style={styles.reqHeaderTexts}>
                            <Text style={styles.reqTitle}>Driver Found!</Text>
                            <Text style={styles.reqSub}>Waiting for confirmation...</Text>
                        </View>
                        <View style={styles.timerCircle}>
                            <Text style={styles.timerNum}>{timeLeft}</Text>
                            <Text style={styles.timerSec}>sec</Text>
                        </View>
                    </View>

                    {/* Driver card */}
                    <View style={styles.driverCard}>
                        <Image source={Images.profilePic} style={styles.driverAvatar} />
                        <View style={styles.driverInfo}>
                            <Text style={styles.driverName}>{MOCK_DRIVER.name}</Text>
                            <View style={styles.driverMeta}>
                                <Ionicons name="star" size={wp(3.5)} color="#F59E0B" />
                                <Text style={styles.driverRating}>{MOCK_DRIVER.rating}</Text>
                                <Text style={styles.driverDot}>·</Text>
                                <Text style={styles.driverTrips}>{MOCK_DRIVER.trips} trips</Text>
                            </View>
                            <View style={styles.plateBadge}>
                                <Ionicons name="car-outline" size={wp(3.5)} color={Colors.primary} />
                                <Text style={styles.plateText}>{MOCK_DRIVER.plate} · {MOCK_DRIVER.car}</Text>
                            </View>
                        </View>
                        <View style={styles.etaBadgeWrap}>
                            <Ionicons name="time-outline" size={wp(4)} color={Colors.primary} />
                            <Text style={styles.etaBadgeTxt}>{MOCK_DRIVER.etaMinutes} min</Text>
                        </View>
                    </View>

                    {/* Route mini */}
                    <View style={styles.routeCard}>
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                            <Text style={styles.routeValue} numberOfLines={1}>{pickup.name}</Text>
                        </View>
                        <View style={styles.routeDivLine} />
                        <View style={styles.routeRow}>
                            <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                            <Text style={styles.routeValue} numberOfLines={1}>{destination.name}</Text>
                        </View>
                    </View>

                    {/* Fare */}
                    <View style={styles.fareRow}>
                        <View style={styles.fareItem}>
                            <Ionicons name="cash-outline" size={wp(4)} color={Colors.primary} />
                            <View>
                                <Text style={styles.fareLabel}>Fare</Text>
                                <Text style={styles.fareValue}>MXN {ridePayload.fare || 650}</Text>
                            </View>
                        </View>
                        <View style={styles.fareDivider} />
                        <View style={styles.fareItem}>
                            <Ionicons name="navigate-outline" size={wp(4)} color={Colors.primary} />
                            <View>
                                <Text style={styles.fareLabel}>Distance</Text>
                                <Text style={styles.fareValue}>{ridePayload.distance || "—"} km</Text>
                            </View>
                        </View>
                    </View>

                    {/* Waiting info + cancel */}
                    <View style={styles.waitingRow}>
                        <View style={styles.waitingInfo}>
                            <ActivityIndicator size="small" color={Colors.primary} />
                            <Text style={styles.waitingTxt}>Waiting for driver to accept...</Text>
                        </View>
                        <TouchableOpacity style={styles.cancelBtnSmall} onPress={handleCancel}>
                            <Text style={styles.cancelBtnSmallTxt}>Cancel</Text>
                        </TouchableOpacity>
                    </View>

                    {/* DEV only — simulate confirm */}
                    <TouchableOpacity style={styles.devBtn} onPress={handleConfirmed}>
                        <Text style={styles.devBtnTxt}>[ DEV ] Simulate Driver Accept</Text>
                    </TouchableOpacity>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    overlayDark: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },

    backBtn: {
        position: "absolute", left: wp(4),
        width: wp(10), height: wp(10), borderRadius: 999,
        backgroundColor: Colors.white, justifyContent: "center", alignItems: "center",
        elevation: 4, shadowColor: Colors.black, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
    },

    // Finding
    findingCenter: { position: "absolute", top: 0, left: 0, right: 0, bottom: "35%", justifyContent: "center", alignItems: "center" },
    findingRing: {
        width: wp(38), height: wp(38), borderRadius: 999,
        backgroundColor: "rgba(255,255,255,0.93)",
        justifyContent: "center", alignItems: "center",
        shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 12,
        marginBottom: hp(2.5),
    },
    findingTitle: { fontSize: FontSize.lg, fontWeight: "900", color: Colors.white, textAlign: "center", textShadowColor: "rgba(0,0,0,0.5)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
    findingReqNum: { fontSize: FontSize.sm, color: "rgba(255,255,255,0.8)", fontWeight: "600", marginTop: hp(0.5) },

    // ETA Banner (confirmed)
    etaBanner: {
        position: "absolute", alignSelf: "center",
        flexDirection: "row", alignItems: "center", gap: wp(2),
        backgroundColor: Colors.primary,
        paddingHorizontal: wp(5), paddingVertical: hp(1.2),
        borderRadius: Radius.round,
        elevation: 8, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 8,
    },
    etaBannerText: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.white },

    // Cards
    bottomCard: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        paddingHorizontal: wp(5), paddingTop: hp(0.5),
        elevation: 24, shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12,
    },
    requestCard: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        paddingHorizontal: wp(5), paddingTop: 0,
        elevation: 24, shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12,
    },
    dragBar: { width: wp(12), height: hp(0.55), backgroundColor: "#E0E0E0", borderRadius: 3, alignSelf: "center", marginTop: hp(1.2), marginBottom: hp(1.5) },

    // Timer bar
    timerBarBg: { height: hp(0.55), backgroundColor: Colors.border, borderRadius: 999, overflow: "hidden" },
    timerBarFill: { height: "100%", backgroundColor: Colors.primary, borderRadius: 999 },

    // Request header
    reqHeader: { flexDirection: "row", alignItems: "center", gap: wp(3), marginBottom: hp(1.5) },
    reqBadge: { width: wp(10), height: wp(10), borderRadius: 999, backgroundColor: Colors.primary, justifyContent: "center", alignItems: "center" },
    reqHeaderTexts: { flex: 1 },
    reqTitle: { fontSize: FontSize.md, fontWeight: "900", color: Colors.black },
    reqSub: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500", marginTop: hp(0.2) },
    timerCircle: { width: wp(14), height: wp(14), borderRadius: 999, borderWidth: 2.5, borderColor: Colors.primary, justifyContent: "center", alignItems: "center" },
    timerNum: { fontSize: FontSize.lg, fontWeight: "900", color: Colors.primary, lineHeight: hp(3) },
    timerSec: { fontSize: hp(1.2), color: Colors.textLight, fontWeight: "600" },

    // Driver card
    driverCard: { flexDirection: "row", alignItems: "center", gap: wp(3), backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3.5), marginBottom: hp(1.5) },
    driverAvatar: { width: wp(13), height: wp(13), borderRadius: 999, borderWidth: 2, borderColor: Colors.primary },
    driverInfo: { flex: 1 },
    driverName: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },
    driverMeta: { flexDirection: "row", alignItems: "center", gap: wp(1), marginTop: hp(0.3) },
    driverRating: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.black },
    driverDot: { color: Colors.textLight },
    driverTrips: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "500" },
    plateBadge: { flexDirection: "row", alignItems: "center", gap: wp(1), backgroundColor: "#EEF0FF", alignSelf: "flex-start", paddingHorizontal: wp(2), paddingVertical: hp(0.3), borderRadius: Radius.xs, marginTop: hp(0.5) },
    plateText: { fontSize: hp(1.3), fontWeight: "700", color: Colors.primary },
    driverActions: { gap: wp(2) },
    actionBtn: { width: wp(10), height: wp(10), borderRadius: 999, backgroundColor: "#EEF0FF", justifyContent: "center", alignItems: "center" },
    etaBadgeWrap: { alignItems: "center", gap: hp(0.3) },
    etaBadgeTxt: { fontSize: FontSize.xs, fontWeight: "800", color: Colors.primary },

    // Route card
    routeCard: { backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3.5), marginBottom: hp(1.5) },
    routeRow: { flexDirection: "row", alignItems: "center", gap: wp(3) },
    routeTexts: { flex: 1 },
    routeLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    routeValue: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black, flex: 1 },
    routeDot: { width: wp(2.5), height: wp(2.5), borderRadius: 999 },
    routeDivLine: { width: 2, height: hp(2), backgroundColor: Colors.border, marginLeft: wp(1), marginVertical: hp(0.4) },

    // Fare
    fareRow: { flexDirection: "row", backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3.5), marginBottom: hp(1.5) },
    fareItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: wp(2.5) },
    fareDivider: { width: 1, backgroundColor: Colors.border, marginHorizontal: wp(2) },
    fareLabel: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600" },
    fareValue: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },

    // Waiting row
    waitingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: hp(1) },
    waitingInfo: { flexDirection: "row", alignItems: "center", gap: wp(2) },
    waitingTxt: { fontSize: FontSize.xs, fontWeight: "600", color: Colors.textLight },
    cancelBtnSmall: { backgroundColor: "#FFE5E5", paddingHorizontal: wp(3.5), paddingVertical: hp(0.8), borderRadius: Radius.round },
    cancelBtnSmallTxt: { fontSize: FontSize.xs, fontWeight: "800", color: Colors.error },

    // Cancel button (confirmed)
    cancelBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: wp(2), borderWidth: 1.5, borderColor: Colors.error, borderRadius: Radius.xl, paddingVertical: hp(1.6) },
    cancelBtnText: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.error },

    // DEV button
    devBtn: { backgroundColor: "#F4F5FC", borderRadius: Radius.lg, paddingVertical: hp(1.2), alignItems: "center", marginTop: hp(0.5) },
    devBtnTxt: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.textLight },

    // Result card
    resultCard: { position: "absolute", bottom: 0, left: 0, right: 0, top: "28%", backgroundColor: Colors.white, borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: wp(6), alignItems: "center" },
    resultIconWrap: { width: wp(24), height: wp(24), borderRadius: 999, justifyContent: "center", alignItems: "center", marginBottom: hp(2) },
    resultTitle: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, marginBottom: hp(1) },
    resultSub: { fontSize: FontSize.sm, color: Colors.textLight, textAlign: "center", fontWeight: "500", marginBottom: hp(3), lineHeight: hp(3) },
    resultBtn: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: wp(2), backgroundColor: Colors.black, borderRadius: Radius.xl, paddingVertical: hp(1.8), marginBottom: hp(1.5) },
    resultBtnText: { fontSize: FontSize.md, fontWeight: "900", color: Colors.white },
    resultBtnOutline: { paddingVertical: hp(1.5) },
    resultBtnOutlineTxt: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textLight },

    // Completed Rating Sheet Styles
    completedCard: {
        position: "absolute", bottom: 0, left: 0, right: 0,
        backgroundColor: Colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30,
        paddingHorizontal: wp(5), paddingTop: hp(0.5), maxHeight: hp(85),
        elevation: 24, shadowColor: Colors.black, shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.15, shadowRadius: 12,
    },
    completedIconWrap: {
        width: wp(20), height: wp(20), borderRadius: 999,
        backgroundColor: "#E8F5E9", justifyContent: "center", alignItems: "center",
        marginBottom: hp(1.5), marginTop: hp(1),
    },
    completedTitle: { fontSize: FontSize.xl, fontWeight: "900", color: Colors.black, textAlign: "center" },
    completedSub: { fontSize: FontSize.sm, color: Colors.textLight, fontWeight: "500", marginTop: hp(0.5), marginBottom: hp(2), textAlign: "center" },
    completedDriverCard: {
        flexDirection: "row", alignItems: "center", gap: wp(3),
        backgroundColor: "#F4F5FC", borderRadius: Radius.lg, padding: wp(3.5),
        width: "100%", marginBottom: hp(2),
    },
    completedDriverAvatar: { width: wp(12), height: wp(12), borderRadius: 999, borderWidth: 1.5, borderColor: Colors.primary },
    completedDriverInfo: { flex: 1 },
    completedDriverName: { fontSize: FontSize.sm, fontWeight: "800", color: Colors.black },
    completedFareTxt: { fontSize: FontSize.xs, color: Colors.textLight, fontWeight: "600", marginTop: hp(0.3) },
    ratingHeaderLabel: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.black, marginBottom: hp(1) },
    starsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: hp(0.8) },
    ratingTextLabel: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.primary, marginBottom: hp(2) },
    commentContainer: { width: "100%", marginBottom: hp(2) },
    commentLabel: { fontSize: FontSize.xs, fontWeight: "700", color: Colors.textLight, marginBottom: hp(0.8) },
    commentInput: {
        width: "100%", minHeight: hp(9), backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg, padding: wp(3.5), fontSize: FontSize.sm,
        color: Colors.black, textAlignVertical: "top", borderWidth: 1, borderColor: "#E5E7EB",
    },
    submitRatingBtn: {
        width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: wp(2), backgroundColor: Colors.primary, borderRadius: Radius.xl,
        paddingVertical: hp(1.8), marginBottom: hp(1),
    },
    submitRatingBtnTxt: { fontSize: FontSize.md, fontWeight: "800", color: Colors.white },
    skipBtn: { paddingVertical: hp(1), paddingHorizontal: wp(4) },
    skipBtnTxt: { fontSize: FontSize.sm, fontWeight: "700", color: Colors.textLight },
});