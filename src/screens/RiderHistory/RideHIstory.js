import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";

// ── Mock rider trips ─────────────────────────────────────────────────────────
const TRIPS = [
    {
        id: "1",
        date: "Today, 10:30 AM",
        passenger: "Amir Khan",
        passengerRating: 4.8,
        pickup: "Bhimnagar, Mumbai",
        destination: "Gate Way of India",
        earned: "MXN 110",
        duration: "22 min",
        distance: "8.4 km",
        rideType: "Caber Black",
        status: "completed",
        paymentMethod: "Cash",
        ratingGiven: 5,
    },
    {
        id: "2",
        date: "Today, 8:45 AM",
        passenger: "Priya Sharma",
        passengerRating: 4.6,
        pickup: "Mumbai Airport T2",
        destination: "Bandra Kurla Complex",
        earned: "MXN 210",
        duration: "35 min",
        distance: "12.1 km",
        rideType: "Caber Plus",
        status: "completed",
        paymentMethod: "Stripe",
        ratingGiven: 4,
    },
    {
        id: "3",
        date: "Yesterday, 6:00 PM",
        passenger: "Rahul Verma",
        passengerRating: 4.9,
        pickup: "Juhu Beach",
        destination: "Powai Lake",
        earned: "MXN 110",
        duration: "28 min",
        distance: "9.7 km",
        rideType: "Caber Black",
        status: "completed",
        paymentMethod: "Cash",
        ratingGiven: 5,
    },
    {
        id: "4",
        date: "Yesterday, 2:00 PM",
        passenger: "Sneha Patel",
        passengerRating: 4.7,
        pickup: "Dharavi",
        destination: "Chhatrapati Shivaji Terminus",
        earned: "—",
        duration: "—",
        distance: "—",
        rideType: "Caber Black",
        status: "cancelled",
        paymentMethod: "Cash",
        ratingGiven: null,
    },
    {
        id: "5",
        date: "Jun 29, 9:00 AM",
        passenger: "Vikram Singh",
        passengerRating: 4.5,
        pickup: "Powai Lake",
        destination: "Mumbai Airport T2",
        earned: "MXN 210",
        duration: "42 min",
        distance: "18.3 km",
        rideType: "Caber Plus",
        status: "completed",
        paymentMethod: "Stripe",
        ratingGiven: 4,
    },
];

const FILTERS = ["All", "Completed", "Cancelled"];
const PERIOD_FILTERS = ["Today", "This Week", "This Month"];

const PERIOD_EARNINGS = {
    Today: { earned: "MXN 850", trips: 7, hours: "5h 30m" },
    "This Week": { earned: "MXN 4,200", trips: 34, hours: "28h 15m" },
    "This Month": { earned: "MXN 16,800", trips: 142, hours: "112h" },
};

export default function RiderHistoryScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [activeFilter, setActiveFilter] = useState("All");
    const [activePeriod, setActivePeriod] = useState("Today");
    const [expandedId, setExpandedId] = useState(null);

    const filtered = TRIPS.filter((t) => {
        if (activeFilter === "All") return true;
        return t.status === activeFilter.toLowerCase();
    });

    const toggleExpand = (id) =>
        setExpandedId((prev) => (prev === id ? null : id));

    const periodData = PERIOD_EARNINGS[activePeriod];
    const completedCount = TRIPS.filter((t) => t.status === "completed").length;

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* ── Header ──────────────────────────────────────────── */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation?.goBack()}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Earnings & History</Text>
                <View style={styles.backBtn} />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + hp(12) }}
            >
                {/* ── Period Filter ─────────────────────────────────── */}
                <View style={styles.periodRow}>
                    {PERIOD_FILTERS.map((p) => (
                        <TouchableOpacity
                            key={p}
                            style={[
                                styles.periodBtn,
                                activePeriod === p && styles.periodBtnActive,
                            ]}
                            onPress={() => setActivePeriod(p)}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={[
                                    styles.periodText,
                                    activePeriod === p && styles.periodTextActive,
                                ]}
                            >
                                {p}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Earnings Hero Card ────────────────────────────── */}
                <View style={styles.heroCard}>
                    <View style={styles.heroTop}>
                        <View style={styles.heroIconWrap}>
                            <Ionicons name="wallet" size={wp(7)} color={Colors.white} />
                        </View>
                        <View>
                            <Text style={styles.heroLabel}>{activePeriod} Earnings</Text>
                            <Text style={styles.heroValue}>{periodData.earned}</Text>
                        </View>
                    </View>

                    <View style={styles.heroStats}>
                        <View style={styles.heroStat}>
                            <Ionicons name="car-outline" size={wp(4.5)} color="rgba(255,255,255,0.7)" />
                            <Text style={styles.heroStatValue}>{periodData.trips}</Text>
                            <Text style={styles.heroStatLabel}>Trips</Text>
                        </View>
                        <View style={styles.heroStatDiv} />
                        <View style={styles.heroStat}>
                            <Ionicons name="time-outline" size={wp(4.5)} color="rgba(255,255,255,0.7)" />
                            <Text style={styles.heroStatValue}>{periodData.hours}</Text>
                            <Text style={styles.heroStatLabel}>Hours</Text>
                        </View>
                        <View style={styles.heroStatDiv} />
                        <View style={styles.heroStat}>
                            <Ionicons name="star-outline" size={wp(4.5)} color="rgba(255,255,255,0.7)" />
                            <Text style={styles.heroStatValue}>4.92</Text>
                            <Text style={styles.heroStatLabel}>Rating</Text>
                        </View>
                    </View>
                </View>

                {/* ── Quick Stats Row ───────────────────────────────── */}
                <View style={styles.quickStatsRow}>
                    <View style={styles.quickStat}>
                        <Text style={styles.quickStatValue}>{completedCount}</Text>
                        <Text style={styles.quickStatLabel}>Completed</Text>
                    </View>
                    <View style={styles.quickStatDiv} />
                    <View style={styles.quickStat}>
                        <Text style={styles.quickStatValue}>
                            {TRIPS.filter((t) => t.status === "cancelled").length}
                        </Text>
                        <Text style={styles.quickStatLabel}>Cancelled</Text>
                    </View>
                    <View style={styles.quickStatDiv} />
                    <View style={styles.quickStat}>
                        <Text style={styles.quickStatValue}>94%</Text>
                        <Text style={styles.quickStatLabel}>Acceptance</Text>
                    </View>
                    <View style={styles.quickStatDiv} />
                    <View style={styles.quickStat}>
                        <Text style={styles.quickStatValue}>MXN 157</Text>
                        <Text style={styles.quickStatLabel}>Per Trip Avg</Text>
                    </View>
                </View>

                {/* ── Trip Filter Tabs ──────────────────────────────── */}
                <View style={styles.filterRow}>
                    {FILTERS.map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={[
                                styles.filterBtn,
                                activeFilter === f && styles.filterBtnActive,
                            ]}
                            onPress={() => setActiveFilter(f)}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    activeFilter === f && styles.filterTextActive,
                                ]}
                            >
                                {f}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* ── Trip List ─────────────────────────────────────── */}
                <View style={styles.listWrap}>
                    {filtered.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="car-outline" size={wp(16)} color={Colors.border} />
                            <Text style={styles.emptyTitle}>No trips found</Text>
                            <Text style={styles.emptySub}>Your trip history will appear here</Text>
                        </View>
                    ) : (
                        filtered.map((trip) => (
                            <TripCard
                                key={trip.id}
                                trip={trip}
                                expanded={expandedId === trip.id}
                                onToggle={() => toggleExpand(trip.id)}
                            />
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

// ── Trip Card ─────────────────────────────────────────────────────────────────
function TripCard({ trip, expanded, onToggle }) {
    const isCompleted = trip.status === "completed";

    return (
        <TouchableOpacity
            style={styles.tripCard}
            activeOpacity={0.92}
            onPress={onToggle}
        >
            {/* Top row */}
            <View style={styles.cardTop}>
                {/* Left icon */}
                <View style={[styles.cardIcon, !isCompleted && styles.cardIconCancelled]}>
                    <Ionicons
                        name="car-sport-outline"
                        size={wp(5.5)}
                        color={isCompleted ? Colors.primary : Colors.error}
                    />
                </View>

                {/* Info */}
                <View style={styles.cardInfo}>
                    <View style={styles.cardTitleRow}>
                        <Text style={styles.cardRideType}>{trip.rideType}</Text>
                        <View
                            style={[
                                styles.statusBadge,
                                isCompleted ? styles.statusCompleted : styles.statusCancelled,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusText,
                                    isCompleted ? styles.statusTextGreen : styles.statusTextRed,
                                ]}
                            >
                                {isCompleted ? "Completed" : "Cancelled"}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.cardDate}>{trip.date}</Text>

                    {/* Passenger */}
                    <View style={styles.passengerRow}>
                        <Image source={Images.profilePic} style={styles.passengerThumb} />
                        <Text style={styles.passengerName}>{trip.passenger}</Text>
                        <View style={styles.passengerRatingRow}>
                            <Ionicons name="star" size={wp(3)} color="#F59E0B" />
                            <Text style={styles.passengerRating}>{trip.passengerRating}</Text>
                        </View>
                    </View>

                    {/* Mini route */}
                    <View style={styles.routeMini}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                        <Text style={styles.routeText} numberOfLines={1}>{trip.pickup}</Text>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routeMini}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                        <Text style={styles.routeText} numberOfLines={1}>{trip.destination}</Text>
                    </View>
                </View>

                {/* Earned + chevron */}
                <View style={styles.cardRight}>
                    <Text style={[styles.earnedText, !isCompleted && styles.earnedCancelled]}>
                        {trip.earned}
                    </Text>
                    <Ionicons
                        name={expanded ? "chevron-up" : "chevron-down"}
                        size={wp(4.5)}
                        color={Colors.textLight}
                        style={{ marginTop: hp(0.5) }}
                    />
                </View>
            </View>

            {/* ── Expanded Details ───────────────────────────────── */}
            {expanded && isCompleted && (
                <View style={styles.expandedSection}>
                    <View style={styles.expandDivider} />

                    {/* Chips */}
                    <View style={styles.chipsRow}>
                        <View style={styles.chip}>
                            <Ionicons name="time-outline" size={wp(3.8)} color={Colors.primary} />
                            <Text style={styles.chipLabel}>Duration</Text>
                            <Text style={styles.chipValue}>{trip.duration}</Text>
                        </View>
                        <View style={styles.chip}>
                            <Ionicons name="navigate-outline" size={wp(3.8)} color={Colors.primary} />
                            <Text style={styles.chipLabel}>Distance</Text>
                            <Text style={styles.chipValue}>{trip.distance}</Text>
                        </View>
                        <View style={styles.chip}>
                            <Ionicons name="wallet-outline" size={wp(3.8)} color={Colors.primary} />
                            <Text style={styles.chipLabel}>Payment</Text>
                            <Text style={styles.chipValue}>{trip.paymentMethod}</Text>
                        </View>
                    </View>

                    {/* Rating given by rider */}
                    {trip.ratingGiven && (
                        <View style={styles.ratingCard}>
                            <Text style={styles.ratingCardLabel}>You rated this passenger</Text>
                            <View style={styles.starsRow}>
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <Ionicons
                                        key={s}
                                        name={s <= trip.ratingGiven ? "star" : "star-outline"}
                                        size={wp(4.5)}
                                        color="#F59E0B"
                                    />
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Earnings breakdown */}
                    <View style={styles.earningsBreakdown}>
                        <View style={styles.breakdownRow}>
                            <Text style={styles.breakdownLabel}>Base Fare</Text>
                            <Text style={styles.breakdownValue}>{trip.earned}</Text>
                        </View>
                        <View style={styles.breakdownDivider} />
                        <View style={styles.breakdownRow}>
                            <Text style={[styles.breakdownLabel, { fontWeight: "900", color: Colors.black }]}>
                                Total Earned
                            </Text>
                            <Text style={[styles.breakdownValue, { color: Colors.primary, fontWeight: "900" }]}>
                                {trip.earned}
                            </Text>
                        </View>
                    </View>
                </View>
            )}
        </TouchableOpacity>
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
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
    },
    backBtn: {
        width: wp(10),
        height: wp(10),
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
    headerTitle: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.black,
    },

    // Period Filter
    periodRow: {
        flexDirection: "row",
        marginHorizontal: wp(4),
        marginBottom: hp(2),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(1),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    periodBtn: {
        flex: 1,
        paddingVertical: hp(1.2),
        borderRadius: Radius.lg,
        alignItems: "center",
    },
    periodBtnActive: {
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    periodText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.textLight,
    },
    periodTextActive: {
        color: Colors.white,
    },

    // Hero Card
    heroCard: {
        marginHorizontal: wp(4),
        backgroundColor: Colors.primary,
        borderRadius: Radius.xl,
        padding: wp(5),
        marginBottom: hp(2),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
    },
    heroTop: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(4),
        marginBottom: hp(2.5),
    },
    heroIconWrap: {
        width: wp(14),
        height: wp(14),
        borderRadius: Radius.round,
        backgroundColor: "rgba(255,255,255,0.2)",
        justifyContent: "center",
        alignItems: "center",
    },
    heroLabel: {
        fontSize: FontSize.xs,
        color: "rgba(255,255,255,0.7)",
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.8,
    },
    heroValue: {
        fontSize: FontSize.xxxl,
        fontWeight: "900",
        color: Colors.white,
        marginTop: hp(0.3),
    },
    heroStats: {
        flexDirection: "row",
        backgroundColor: "rgba(255,255,255,0.15)",
        borderRadius: Radius.lg,
        paddingVertical: hp(1.5),
    },
    heroStat: {
        flex: 1,
        alignItems: "center",
        gap: hp(0.3),
    },
    heroStatValue: {
        fontSize: FontSize.md,
        fontWeight: "900",
        color: Colors.white,
    },
    heroStatLabel: {
        fontSize: hp(1.2),
        color: "rgba(255,255,255,0.65)",
        fontWeight: "600",
    },
    heroStatDiv: {
        width: 1,
        backgroundColor: "rgba(255,255,255,0.25)",
        marginVertical: hp(0.5),
    },

    // Quick Stats
    quickStatsRow: {
        flexDirection: "row",
        marginHorizontal: wp(4),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        paddingVertical: hp(2),
        marginBottom: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    quickStat: {
        flex: 1,
        alignItems: "center",
    },
    quickStatValue: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.black,
    },
    quickStatLabel: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.2),
        textAlign: "center",
    },
    quickStatDiv: {
        width: 1,
        backgroundColor: Colors.border,
        marginVertical: hp(0.5),
    },

    // Filter
    filterRow: {
        flexDirection: "row",
        paddingHorizontal: wp(4),
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    filterBtn: {
        paddingHorizontal: wp(4),
        paddingVertical: hp(0.8),
        borderRadius: Radius.round,
        backgroundColor: Colors.white,
        borderWidth: 1.5,
        borderColor: Colors.border,
    },
    filterBtnActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    filterText: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.textLight,
    },
    filterTextActive: { color: Colors.white },

    // List
    listWrap: {
        paddingHorizontal: wp(4),
        gap: hp(1.5),
    },

    // Trip Card
    tripCard: {
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(4),
        marginBottom: hp(1.5),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    cardTop: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: wp(3),
    },
    cardIcon: {
        width: wp(12),
        height: wp(12),
        borderRadius: Radius.lg,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },
    cardIconCancelled: { backgroundColor: "#FFE5E5" },
    cardInfo: { flex: 1 },
    cardTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        marginBottom: hp(0.3),
    },
    cardRideType: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
    },
    statusBadge: {
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.2),
        borderRadius: Radius.xs,
    },
    statusCompleted: { backgroundColor: "#E6F9EE" },
    statusCancelled: { backgroundColor: "#FFE5E5" },
    statusText: { fontSize: hp(1.2), fontWeight: "700" },
    statusTextGreen: { color: Colors.success },
    statusTextRed: { color: Colors.error },
    cardDate: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginBottom: hp(0.8),
    },
    passengerRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        marginBottom: hp(0.8),
    },
    passengerThumb: {
        width: wp(6),
        height: wp(6),
        borderRadius: Radius.round,
        borderWidth: 1.5,
        borderColor: Colors.primary,
    },
    passengerName: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
        flex: 1,
    },
    passengerRatingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(0.5),
    },
    passengerRating: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },
    routeMini: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
    },
    routeDot: {
        width: wp(2),
        height: wp(2),
        borderRadius: Radius.round,
    },
    routeText: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: Colors.text,
        flex: 1,
    },
    routeLine: {
        width: 1.5,
        height: hp(1.2),
        backgroundColor: Colors.border,
        marginLeft: wp(0.8),
        marginVertical: hp(0.2),
    },
    cardRight: { alignItems: "flex-end" },
    earnedText: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.primary,
    },
    earnedCancelled: { color: Colors.textLight },

    // Expanded
    expandedSection: { marginTop: hp(1.5) },
    expandDivider: {
        height: 1,
        backgroundColor: "#F4F5FC",
        marginBottom: hp(1.5),
    },
    chipsRow: {
        flexDirection: "row",
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    chip: {
        flex: 1,
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(2.5),
        alignItems: "center",
        gap: hp(0.3),
    },
    chipLabel: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "600",
    },
    chipValue: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.black,
    },
    ratingCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFF8E6",
        borderRadius: Radius.lg,
        padding: wp(3),
        marginBottom: hp(1.5),
    },
    ratingCardLabel: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: Colors.textLight,
    },
    starsRow: {
        flexDirection: "row",
        gap: wp(0.5),
    },
    earningsBreakdown: {
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3.5),
    },
    breakdownRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    breakdownLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
    },
    breakdownValue: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.black,
    },
    breakdownDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: hp(1),
    },

    // Empty
    emptyState: {
        alignItems: "center",
        paddingTop: hp(8),
        gap: hp(1),
    },
    emptyTitle: {
        fontSize: FontSize.lg,
        fontWeight: "800",
        color: Colors.black,
        marginTop: hp(1),
    },
    emptySub: {
        fontSize: FontSize.sm,
        color: Colors.textLight,
        fontWeight: "500",
    },
});