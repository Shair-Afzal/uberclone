import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";

// ── Mock ride history data ───────────────────────────────────────────────────
const RIDES = [
    {
        id: "1",
        date: "Today, 10:30 AM",
        pickup: "Bhimnagar, Mumbai",
        destination: "Gate Way of India",
        price: "MXN 110",
        status: "completed",
        rideType: "Caber Black",
        driver: "Arjun Mehta",
        rating: 5,
        duration: "22 min",
        distance: "8.4 km",
        paymentMethod: "Cash",
    },
    {
        id: "2",
        date: "Yesterday, 6:15 PM",
        pickup: "Bandra Kurla Complex",
        destination: "Juhu Beach",
        price: "MXN 210",
        status: "completed",
        rideType: "Caber Plus",
        driver: "Rohit Sharma",
        rating: 4,
        duration: "35 min",
        distance: "12.1 km",
        paymentMethod: "Stripe",
    },
    {
        id: "3",
        date: "Jul 1, 2:00 PM",
        pickup: "Mumbai Airport T2",
        destination: "Bhimnagar, Mumbai",
        price: "MXN 110",
        status: "cancelled",
        rideType: "Caber Black",
        driver: "—",
        rating: null,
        duration: "—",
        distance: "—",
        paymentMethod: "Cash",
    },
    {
        id: "4",
        date: "Jun 29, 9:00 AM",
        pickup: "Powai Lake",
        destination: "Chhatrapati Shivaji Terminus",
        price: "MXN 210",
        status: "completed",
        rideType: "Caber Plus",
        driver: "Vikas Nair",
        rating: 5,
        duration: "42 min",
        distance: "18.3 km",
        paymentMethod: "Stripe",
    },
    {
        id: "5",
        date: "Jun 27, 11:45 AM",
        pickup: "Dharavi",
        destination: "Bandra Kurla Complex",
        price: "MXN 110",
        status: "completed",
        rideType: "Caber Black",
        driver: "Sanjay Gupta",
        rating: 4,
        duration: "28 min",
        distance: "9.7 km",
        paymentMethod: "Cash",
    },
];

const FILTERS = ["All", "Completed", "Cancelled"];

export default function RideHistoryScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const [activeFilter, setActiveFilter] = useState("All");
    const [expandedId, setExpandedId] = useState(null);

    const filtered = RIDES.filter((r) => {
        if (activeFilter === "All") return true;
        return r.status === activeFilter.toLowerCase();
    });

    const toggleExpand = (id) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    // Summary stats
    const completed = RIDES.filter((r) => r.status === "completed").length;
    const totalSpent = completed * 110;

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
                <Text style={styles.headerTitle}>Ride History</Text>
                <View style={styles.backBtn} />
            </View>

            {/* ── Summary Card ─────────────────────────────────────── */}
            <View style={styles.summaryCard}>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryValue}>{RIDES.length}</Text>
                    <Text style={styles.summaryLabel}>Total Rides</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryValue}>{completed}</Text>
                    <Text style={styles.summaryLabel}>Completed</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryValue}>MXN {totalSpent}</Text>
                    <Text style={styles.summaryLabel}>Total Spent</Text>
                </View>
            </View>

            {/* ── Filter Tabs ───────────────────────────────────────── */}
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

            {/* ── Ride List ─────────────────────────────────────────── */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.listContent,
                    { paddingBottom: insets.bottom + hp(12) },
                ]}
            >
                {filtered.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="car-outline" size={wp(16)} color={Colors.border} />
                        <Text style={styles.emptyTitle}>No rides yet</Text>
                        <Text style={styles.emptySub}>Your ride history will appear here</Text>
                    </View>
                ) : (
                    filtered.map((ride) => (
                        <RideCard
                            key={ride.id}
                            ride={ride}
                            expanded={expandedId === ride.id}
                            onToggle={() => toggleExpand(ride.id)}
                        />
                    ))
                )}
            </ScrollView>
        </View>
    );
}

// ── Ride Card Component ───────────────────────────────────────────────────────
function RideCard({ ride, expanded, onToggle }) {
    const isCompleted = ride.status === "completed";

    return (
        <TouchableOpacity
            style={styles.rideCard}
            activeOpacity={0.92}
            onPress={onToggle}
        >
            {/* Top row */}
            <View style={styles.cardTop}>
                {/* Ride type icon */}
                <View style={[styles.rideTypeIcon, !isCompleted && styles.rideTypeIconCancelled]}>
                    <Image
                        source={Images.carBlack}
                        style={styles.carThumb}
                    />
                </View>

                {/* Info */}
                <View style={styles.cardInfo}>
                    <View style={styles.cardTitleRow}>
                        <Text style={styles.rideType}>{ride.rideType}</Text>
                        <View
                            style={[
                                styles.statusBadge,
                                isCompleted ? styles.statusCompleted : styles.statusCancelled,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusText,
                                    isCompleted ? styles.statusTextCompleted : styles.statusTextCancelled,
                                ]}
                            >
                                {isCompleted ? "Completed" : "Cancelled"}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.rideDate}>{ride.date}</Text>

                    {/* Route mini */}
                    <View style={styles.routeMini}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                        <Text style={styles.routeMiniText} numberOfLines={1}>
                            {ride.pickup}
                        </Text>
                    </View>
                    <View style={styles.routeMiniLine} />
                    <View style={styles.routeMini}>
                        <View style={[styles.routeDot, { backgroundColor: Colors.black }]} />
                        <Text style={styles.routeMiniText} numberOfLines={1}>
                            {ride.destination}
                        </Text>
                    </View>
                </View>

                {/* Price + chevron */}
                <View style={styles.cardRight}>
                    <Text style={styles.ridePrice}>{ride.price}</Text>
                    <Ionicons
                        name={expanded ? "chevron-up" : "chevron-down"}
                        size={wp(4.5)}
                        color={Colors.textLight}
                        style={{ marginTop: hp(0.5) }}
                    />
                </View>
            </View>

            {/* ── Expanded Details ───────────────────────────────── */}
            {expanded && (
                <View style={styles.expandedSection}>
                    <View style={styles.expandDivider} />

                    {/* Stats row */}
                    <View style={styles.detailsRow}>
                        <DetailChip
                            icon="time-outline"
                            label="Duration"
                            value={ride.duration}
                        />
                        <DetailChip
                            icon="navigate-outline"
                            label="Distance"
                            value={ride.distance}
                        />
                        <DetailChip
                            icon="wallet-outline"
                            label="Payment"
                            value={ride.paymentMethod}
                        />
                    </View>

                    {/* Driver row */}
                    {isCompleted && (
                        <View style={styles.driverRow}>
                            <View style={styles.driverLeft}>
                                <Image source={Images.profilePic} style={styles.driverThumb} />
                                <View>
                                    <Text style={styles.driverLabel}>Driver</Text>
                                    <Text style={styles.driverName}>{ride.driver}</Text>
                                </View>
                            </View>

                            {/* Star rating */}
                            {ride.rating && (
                                <View style={styles.starsRow}>
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Ionicons
                                            key={s}
                                            name={s <= ride.rating ? "star" : "star-outline"}
                                            size={wp(4)}
                                            color="#F59E0B"
                                        />
                                    ))}
                                </View>
                            )}
                        </View>
                    )}

                    {/* Book again button */}
                    {isCompleted && (
                        <TouchableOpacity style={styles.bookAgainBtn} activeOpacity={0.85}>
                            <Ionicons name="refresh-outline" size={wp(4)} color={Colors.white} />
                            <Text style={styles.bookAgainText}>Book Again</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </TouchableOpacity>
    );
}

// ── Detail Chip ───────────────────────────────────────────────────────────────
function DetailChip({ icon, label, value }) {
    return (
        <View style={styles.detailChip}>
            <Ionicons name={icon} size={wp(4)} color={Colors.primary} />
            <Text style={styles.detailChipLabel}>{label}</Text>
            <Text style={styles.detailChipValue}>{value}</Text>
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
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        backgroundColor: "#F4F5FC",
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

    // Summary Card
    summaryCard: {
        flexDirection: "row",
        marginHorizontal: wp(4),
        marginBottom: hp(2),
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        paddingVertical: hp(2),
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    summaryItem: {
        flex: 1,
        alignItems: "center",
    },
    summaryValue: {
        fontSize: FontSize.lg,
        fontWeight: "900",
        color: Colors.black,
    },
    summaryLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginTop: hp(0.3),
    },
    summaryDivider: {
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
    filterTextActive: {
        color: Colors.white,
    },

    // List
    listContent: {
        paddingHorizontal: wp(4),
        gap: hp(1.5),
    },

    // Ride Card
    rideCard: {
        backgroundColor: Colors.white,
        borderRadius: Radius.xl,
        padding: wp(4),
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
    rideTypeIcon: {
        width: wp(14),
        height: wp(14),
        borderRadius: Radius.lg,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },
    rideTypeIconCancelled: {
        backgroundColor: "#FFF0F0",
    },
    carThumb: {
        width: wp(10),
        height: hp(4),
        resizeMode: "contain",
    },
    cardInfo: {
        flex: 1,
    },
    cardTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        marginBottom: hp(0.3),
    },
    rideType: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
    },
    statusBadge: {
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.2),
        borderRadius: Radius.xs,
    },
    statusCompleted: {
        backgroundColor: "#E6F9EE",
    },
    statusCancelled: {
        backgroundColor: "#FFE5E5",
    },
    statusText: {
        fontSize: hp(1.2),
        fontWeight: "700",
    },
    statusTextCompleted: {
        color: Colors.success,
    },
    statusTextCancelled: {
        color: Colors.error,
    },
    rideDate: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
        marginBottom: hp(0.8),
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
    routeMiniText: {
        fontSize: FontSize.xs,
        color: Colors.text,
        fontWeight: "600",
        flex: 1,
    },
    routeMiniLine: {
        width: 1.5,
        height: hp(1.2),
        backgroundColor: Colors.border,
        marginLeft: wp(0.8),
        marginVertical: hp(0.2),
    },
    cardRight: {
        alignItems: "flex-end",
    },
    ridePrice: {
        fontSize: FontSize.sm,
        fontWeight: "900",
        color: Colors.black,
    },

    // Expanded
    expandedSection: {
        marginTop: hp(1.5),
    },
    expandDivider: {
        height: 1,
        backgroundColor: "#F4F5FC",
        marginBottom: hp(1.5),
    },
    detailsRow: {
        flexDirection: "row",
        gap: wp(2),
        marginBottom: hp(1.5),
    },
    detailChip: {
        flex: 1,
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(2.5),
        alignItems: "center",
        gap: hp(0.4),
    },
    detailChipLabel: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "600",
    },
    detailChipValue: {
        fontSize: FontSize.xs,
        fontWeight: "800",
        color: Colors.black,
    },
    driverRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        padding: wp(3),
        marginBottom: hp(1.5),
    },
    driverLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2.5),
    },
    driverThumb: {
        width: wp(9),
        height: wp(9),
        borderRadius: Radius.round,
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    driverLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "500",
    },
    driverName: {
        fontSize: FontSize.sm,
        fontWeight: "700",
        color: Colors.black,
    },
    starsRow: {
        flexDirection: "row",
        gap: wp(0.5),
    },
    bookAgainBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: wp(2),
        backgroundColor: Colors.black,
        borderRadius: Radius.xl,
        paddingVertical: hp(1.4),
    },
    bookAgainText: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.white,
    },

    // Empty
    emptyState: {
        alignItems: "center",
        paddingTop: hp(10),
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