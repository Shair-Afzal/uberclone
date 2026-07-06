import React, { useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, Spacing, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";
import Button from "../../components/Button";
import MapView from "react-native-maps";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function HomeScreen({navigation}) {
    const insets = useSafeAreaInsets();

    // Selection states
    const [selectedRide, setSelectedRide] = useState("CaberBlack");
    const [selectedPayment, setSelectedPayment] = useState("Cash");

    // Ride prices mapping
    const prices = {
        CaberBlack: 110,
        CaberPlus: 210,
    };

    const currentPrice = prices[selectedRide];

    const handleBookNow = () => {
        const rideName = selectedRide === "CaberBlack" ? "Caber Black" : "Caber Plus";
        const paymentMethod = selectedPayment === "Cash" ? "Cash" : "Stripe";

        Alert.alert(
            "Booking Confirmed!",
            `Your ride with ${rideName} has been booked.\nTotal Price: ${currentPrice} MXN\nPayment Method: ${paymentMethod}\nDriver will arrive in 5 minutes.`,
            [{ text: "OK", onPress: () => console.log("Booking Confirmed Alert Closed") }]
        );
    };

    // Calculate bottom sheet height dynamically
    const bottomSheetHeight = SCREEN_HEIGHT - insets.top - hp(12);

    return (
        <View style={styles.container}>
            {/* Map Background */}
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

            {/* Top Overlay Header */}
            <View style={[styles.headerContainer, { paddingTop: insets.top + hp(1) }]}>
                <Text style={styles.caberLogo}>CABER</Text>

                <TouchableOpacity style={styles.profileContainer}
                onPress={()=>navigation.navigate("Profile")}

                >
                    <Image
                        source={Images.profilePic}
                        style={styles.profilePic}
                    />
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>150 MAX</Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Bottom Sheet - Simple View-based (no gorhom dependency) */}
            <View style={[styles.bottomSheetContainer, { height: bottomSheetHeight }]}>
                {/* Drag Indicator */}
                <View style={styles.dragIndicator} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[
                        styles.scrollContent,
                        { paddingBottom: insets.bottom + hp(3) }
                    ]}
                >
                    {/* Pickup and Destination Details */}
                    <View style={styles.addressSection}>
                        {/* Left column: Path Indicator */}
                        <View style={styles.pathIndicatorColumn}>
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="walk" size={FontSize.md} color={Colors.primary} />
                            </View>
                            {/* Dotted Line */}
                            <View style={styles.dottedLine} />
                            <View style={styles.pathIconCircle}>
                                <Ionicons name="navigate" size={FontSize.md} color={Colors.primary} />
                            </View>
                        </View>

                        {/* Right column: Address Boxes */}
                        <View style={styles.addressBoxesColumn}>
                            {/* Pickup Point Box */}
                            <TouchableOpacity style={styles.addressBox}
                            onPress={()=>navigation.navigate("Search")}
                            >
                                <Text style={styles.addressLabel}>Pickup Point</Text>
                                <Text style={styles.addressValue} numberOfLines={1}>
                                    Bhimnagar, mumbai, Maharash..
                                </Text>
                            </TouchableOpacity>

                            {/* Destination Box */}
                            <View style={styles.addressBox}>
                                <Text style={styles.addressLabel}>Destination</Text>
                                <Text style={styles.addressValue} numberOfLines={1}>
                                    Gate way of india
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Choose Ride Section */}
                    <Text style={styles.sectionTitle}>Choose Ride</Text>
                    <View style={styles.optionsRow}>
                        {/* Caber Black Card */}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={[
                                styles.rideCard,
                                selectedRide === "CaberBlack" ? styles.selectedCard : styles.unselectedCard,
                            ]}
                            onPress={() => setSelectedRide("CaberBlack")}
                        >
                            <Image
                                source={Images.carBlack}
                                style={styles.rideImage}
                            />
                            <View>
                                <Text
                                    style={[
                                        styles.rideTitle,
                                        selectedRide === "CaberBlack" ? styles.selectedText : styles.unselectedText,
                                    ]}
                                >
                                    Caber Black
                                </Text>
                                <Text
                                    style={[
                                        styles.ridePrice,
                                        selectedRide === "CaberBlack" ? styles.selectedPriceText : styles.unselectedPriceText,
                                    ]}
                                >
                                    MXN 110
                                </Text>
                            </View>
                        </TouchableOpacity>

                        {/* Caber Plus Card */}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={[
                                styles.rideCard,
                                selectedRide === "CaberPlus" ? styles.selectedCard : styles.unselectedCard,
                            ]}
                            onPress={() => setSelectedRide("CaberPlus")}
                        >
                            <Image
                                source={Images.carWhite}
                                style={styles.rideImage}
                            />
                            <View>
                                <Text
                                    style={[
                                        styles.rideTitle,
                                        selectedRide === "CaberPlus" ? styles.selectedText : styles.unselectedText,
                                    ]}
                                >
                                    Caber Plus
                                </Text>
                                <Text
                                    style={[
                                        styles.ridePrice,
                                        selectedRide === "CaberPlus" ? styles.selectedPriceText : styles.unselectedPriceText,
                                    ]}
                                >
                                    MXN 210
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Pick Payment Section */}
                    <Text style={styles.sectionTitle}>Pick Payment</Text>
                    <View style={styles.optionsRow}>
                        {/* Cash Card */}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={[
                                styles.paymentCard,
                                selectedPayment === "Cash" ? styles.selectedCard : styles.unselectedCard,
                            ]}
                            onPress={() => setSelectedPayment("Cash")}
                        >
                            <Image
                                source={Images.cashIcon}
                                style={styles.paymentIcon}
                            />
                            <Text
                                style={[
                                    styles.paymentTitle,
                                    selectedPayment === "Cash" ? styles.selectedText : styles.unselectedText,
                                ]}
                            >
                                By Cash
                            </Text>
                        </TouchableOpacity>

                        {/* Stripe Card */}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={[
                                styles.paymentCard,
                                selectedPayment === "Stripe" ? styles.selectedCard : styles.unselectedCard,
                            ]}
                            onPress={() => setSelectedPayment("Stripe")}
                        >
                            <Image
                                source={Images.coinIcon}
                                style={styles.paymentIcon}
                            />
                            <Text
                                style={[
                                    styles.paymentTitle,
                                    selectedPayment === "Stripe" ? styles.selectedText : styles.unselectedText,
                                ]}
                            >
                                Stripe
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Book Now Action Button */}
                    <Button
                        title={`${currentPrice} MXN BOOK NOW`}
                        onPress={handleBookNow}
                        variant="dark"
                        style={styles.bookNowBtn}
                    />
                </ScrollView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    mapBackground: {
        width: "100%",
        height: "100%",
        position: "absolute",
    },
    headerContainer: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: wp(6),
        zIndex: 10,
    },
    caberLogo: {
        fontSize: FontSize.xl,
        fontWeight: "900",
        color: Colors.black,
        letterSpacing: 1,
    },
    profileContainer: {
        alignItems: "center",
        position: "relative",
    },
    profilePic: {
        width: hp(6.2),
        height: hp(6.2),
        borderRadius: Radius.round,
        borderWidth: 2.5,
        borderColor: Colors.white,
    },
    badgeContainer: {
        position: "absolute",
        bottom: hp(-1.2),
        backgroundColor: "#0000FF",
        paddingHorizontal: wp(2.5),
        paddingVertical: hp(0.3),
        borderRadius: Radius.sm,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
    badgeText: {
        fontSize: hp(1.1),
        fontWeight: "900",
        color: Colors.white,
    },
    bottomSheetContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Colors.white,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 24,
    },
    dragIndicator: {
        width: wp(12),
        height: hp(0.6),
        backgroundColor: "#E0E0E0",
        borderRadius: 3,
        marginTop: hp(1.5),
        alignSelf: "center",
    },
    scrollContent: {
        paddingHorizontal: wp(6),
        paddingTop: hp(1.5),
    },
    addressSection: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: hp(2.5),
    },
    pathIndicatorColumn: {
        alignItems: "center",
        justifyContent: "space-between",
        height: hp(12),
        marginRight: wp(3),
        paddingVertical: hp(0.5),
    },
    pathIconCircle: {
        width: hp(3.6),
        height: hp(3.6),
        borderRadius: Radius.round,
        backgroundColor: "#F4F5FC",
        justifyContent: "center",
        alignItems: "center",
    },
    dottedLine: {
        width: 1.5,
        flex: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderStyle: "dashed",
        marginVertical: hp(0.5),
    },
    addressBoxesColumn: {
        flex: 1,
        gap: hp(1.5),
    },
    addressBox: {
        height: hp(6.2),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.lg,
        justifyContent: "center",
        paddingHorizontal: wp(4),
    },
    addressLabel: {
        fontSize: FontSize.xs,
        color: Colors.textLight,
        fontWeight: "600",
        marginBottom: hp(0.2),
    },
    addressValue: {
        fontSize: FontSize.sm,
        color: Colors.text,
        fontWeight: "700",
    },
    sectionTitle: {
        fontSize: FontSize.md,
        fontWeight: "800",
        color: Colors.black,
        marginTop: hp(1.5),
        marginBottom: hp(1.5),
    },
    optionsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: wp(4),
        marginBottom: hp(1),
    },
    rideCard: {
        flex: 1,
        // height: hp(17.5),
        borderRadius: Radius.lg,
        padding: wp(3.5),
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    rideImage: {
        width: wp(30),
        height:wp(20),
        resizeMode: "contain",
        alignSelf: "center",
    },
    rideTitle: {
        fontSize: FontSize.sm,
        fontWeight: "800",
    },
    ridePrice: {
        fontSize: FontSize.xs,
        fontWeight: "600",
        marginTop: hp(0.2),
    },
    paymentCard: {
        flex: 1,
        // height: hp(13.5),
        borderRadius: Radius.lg,
        padding: wp(3.5),
        
        justifyContent: "space-between",
        alignItems: "flex-start",
    },
    paymentIcon: {
        width: wp(12),
        height: wp(20),
        resizeMode: "contain",
    },
    paymentTitle: {
        fontSize: FontSize.sm,
        fontWeight: "800",
    },
    selectedCard: {
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    unselectedCard: {
        backgroundColor: "#F4F5FC",
    },
    selectedText: {
        color: Colors.white,
    },
    unselectedText: {
        color: Colors.black,
    },
    selectedPriceText: {
        color: Colors.white,
    },
    unselectedPriceText: {
        color: Colors.textLight,
    },
    bookNowBtn: {
        backgroundColor: Colors.black,
        height: hp(6.5),
        borderRadius: Radius.xl,
        marginTop: hp(3.5),
    },
});