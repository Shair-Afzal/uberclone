import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, FontSize, Radius, wp, hp } from "../../constants";
import { Images } from "../../constants/Images";

// ── Quick Reply Templates ────────────────────────────────────────────────────
const QUICK_REPLIES = [
    "I'm on my way 🚗",
    "Almost there!",
    "Please wait 2 mins",
    "I'm outside",
    "Can't find you",
    "OK 👍",
];

// ── Initial mock messages ────────────────────────────────────────────────────
const INITIAL_MESSAGES = [
    {
        id: "1",
        text: "Hello! I'm on my way to your pickup point.",
        sender: "other",
        time: "10:28 AM",
        status: "read",
    },
    {
        id: "2",
        text: "Great, I'll be waiting outside the main gate 👋",
        sender: "me",
        time: "10:29 AM",
        status: "read",
    },
    {
        id: "3",
        text: "Almost there, 2 minutes away!",
        sender: "other",
        time: "10:30 AM",
        status: "read",
    },
];

export default function ChatScreen({ navigation, route }) {
    const insets = useSafeAreaInsets();
    // userName and userType can be passed via navigation params
    const userName = route?.params?.userName || "Arjun Mehta";
    const userType = route?.params?.userType || "user"; // "user" or "rider"

    const [messages, setMessages] = useState(INITIAL_MESSAGES);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [showQuickReplies, setShowQuickReplies] = useState(true);

    const flatListRef = useRef(null);
    const inputRef = useRef(null);
    const typingAnim = useRef(new Animated.Value(0)).current;

    // Simulate other person typing after user sends
    const simulateTyping = () => {
        setIsTyping(true);
        Animated.loop(
            Animated.sequence([
                Animated.timing(typingAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(typingAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
            ]),
            { iterations: 4 }
        ).start(() => {
            setIsTyping(false);
            const autoReplies = [
                "OK, I see you!",
                "Perfect, coming your way 🚗",
                "Got it, thanks!",
                "Sure, no problem!",
            ];
            const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now().toString() + "_auto",
                    text: reply,
                    sender: "other",
                    time: getCurrentTime(),
                    status: "delivered",
                },
            ]);
        });
    };

    const getCurrentTime = () => {
        const now = new Date();
        let h = now.getHours();
        const m = now.getMinutes().toString().padStart(2, "0");
        const ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return `${h}:${m} ${ampm}`;
    };

    const handleSend = (text = inputText) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        const newMsg = {
            id: Date.now().toString(),
            text: trimmed,
            sender: "me",
            time: getCurrentTime(),
            status: "sent",
        };
        setMessages((prev) => [...prev, newMsg]);
        setInputText("");
        setShowQuickReplies(false);

        // Auto scroll
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

        // Simulate reply after 1.5s
        setTimeout(() => simulateTyping(), 1500);
    };

    const handleQuickReply = (text) => {
        handleSend(text);
    };

    useEffect(() => {
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 200);
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        }
    }, [messages]);

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={0}
        >
            <View style={[styles.inner, { paddingTop: insets.top }]}>

                {/* ── Header ──────────────────────────────────────── */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation?.goBack()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="arrow-back" size={wp(5.5)} color={Colors.black} />
                    </TouchableOpacity>

                    {/* User info */}
                    <TouchableOpacity style={styles.headerCenter} activeOpacity={0.8}>
                        <View style={styles.avatarWrap}>
                            <Image source={Images.profilePic} style={styles.headerAvatar} />
                            <View style={styles.onlineDot} />
                        </View>
                        <View>
                            <Text style={styles.headerName}>{userName}</Text>
                            <Text style={styles.headerStatus}>
                                {userType === "rider" ? "Your Driver" : "Passenger"}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Call button */}
                    <TouchableOpacity style={styles.callBtn} activeOpacity={0.8}>
                        <Ionicons name="call" size={wp(5)} color={Colors.primary} />
                    </TouchableOpacity>
                </View>

                {/* ── Ride Info Banner ─────────────────────────────── */}
                <View style={styles.rideBanner}>
                    <Ionicons name="car-sport-outline" size={wp(4.5)} color={Colors.primary} />
                    <Text style={styles.rideBannerText} numberOfLines={1}>
                        {userType === "rider"
                            ? "Heading to Gate Way of India"
                            : "Driver heading to your pickup"}
                    </Text>
                    <View style={styles.etaBadge}>
                        <Text style={styles.etaBadgeText}>4 min</Text>
                    </View>
                </View>

                {/* ── Messages List ────────────────────────────────── */}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.messagesList}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <MessageBubble
                            message={item}
                            showAvatar={
                                item.sender === "other" &&
                                (index === messages.length - 1 ||
                                    messages[index + 1]?.sender !== "other")
                            }
                        />
                    )}
                    ListFooterComponent={
                        isTyping ? (
                            <TypingIndicator typingAnim={typingAnim} userName={userName} />
                        ) : null
                    }
                />

                {/* ── Quick Replies ────────────────────────────────── */}
                {showQuickReplies && (
                    <View style={styles.quickRepliesWrap}>
                        <FlatList
                            data={QUICK_REPLIES}
                            horizontal
                            keyExtractor={(item) => item}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.quickRepliesList}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.quickReplyChip}
                                    onPress={() => handleQuickReply(item)}
                                    activeOpacity={0.75}
                                >
                                    <Text style={styles.quickReplyText}>{item}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}

                {/* ── Input Bar ────────────────────────────────────── */}
                <View style={[styles.inputBar, { paddingBottom: insets.bottom + hp(1) }]}>
                    <TouchableOpacity
                        style={styles.quickReplyToggle}
                        onPress={() => setShowQuickReplies((p) => !p)}
                        activeOpacity={0.75}
                    >
                        <Ionicons
                            name={showQuickReplies ? "chevron-down" : "flash"}
                            size={wp(5)}
                            color={Colors.primary}
                        />
                    </TouchableOpacity>

                    <View style={styles.inputWrap}>
                        <TextInput
                            ref={inputRef}
                            style={styles.input}
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Type a message..."
                            placeholderTextColor={Colors.textLight}
                            returnKeyType="send"
                            onSubmitEditing={() => handleSend()}
                            multiline
                            maxLength={200}
                        />
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.sendBtn,
                            inputText.trim().length === 0 && styles.sendBtnDisabled,
                        ]}
                        onPress={() => handleSend()}
                        activeOpacity={0.85}
                        disabled={inputText.trim().length === 0}
                    >
                        <Ionicons name="send" size={wp(4.5)} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

// ── Message Bubble ────────────────────────────────────────────────────────────
function MessageBubble({ message, showAvatar }) {
    const isMe = message.sender === "me";

    return (
        <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
            {/* Avatar for other person */}
            {!isMe && (
                <View style={styles.bubbleAvatarWrap}>
                    {showAvatar ? (
                        <Image source={Images.profilePic} style={styles.bubbleAvatar} />
                    ) : (
                        <View style={styles.bubbleAvatarPlaceholder} />
                    )}
                </View>
            )}

            <View style={[styles.bubbleWrap, isMe && styles.bubbleWrapMe]}>
                <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
                    <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
                        {message.text}
                    </Text>
                </View>

                {/* Time + status */}
                <View style={[styles.bubbleMeta, isMe && styles.bubbleMetaMe]}>
                    <Text style={styles.bubbleTime}>{message.time}</Text>
                    {isMe && (
                        <Ionicons
                            name={
                                message.status === "read"
                                    ? "checkmark-done"
                                    : message.status === "delivered"
                                    ? "checkmark-done-outline"
                                    : "checkmark"
                            }
                            size={wp(3)}
                            color={message.status === "read" ? Colors.primary : Colors.textLight}
                        />
                    )}
                </View>
            </View>
        </View>
    );
}

// ── Typing Indicator ──────────────────────────────────────────────────────────
function TypingIndicator({ typingAnim, userName }) {
    return (
        <View style={styles.bubbleRow}>
            <View style={styles.bubbleAvatarWrap}>
                <Image source={Images.profilePic} style={styles.bubbleAvatar} />
            </View>
            <View style={styles.typingBubble}>
                {[0, 1, 2].map((i) => (
                    <Animated.View
                        key={i}
                        style={[
                            styles.typingDot,
                            {
                                opacity: typingAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: i === 1 ? [1, 0] : [0.3, 1],
                                }),
                            },
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    inner: {
        flex: 1,
        backgroundColor: Colors.white,
    },

    // Header
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        backgroundColor: Colors.white,
        gap: wp(3),
    },
    backBtn: {
        width: wp(9),
        height: wp(9),
        borderRadius: Radius.round,
        backgroundColor: "#F4F5FC",
        justifyContent: "center",
        alignItems: "center",
    },
    headerCenter: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2.5),
    },
    avatarWrap: { position: "relative" },
    headerAvatar: {
        width: wp(11),
        height: wp(11),
        borderRadius: Radius.round,
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    onlineDot: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: wp(3),
        height: wp(3),
        borderRadius: Radius.round,
        backgroundColor: Colors.success,
        borderWidth: 1.5,
        borderColor: Colors.white,
    },
    headerName: {
        fontSize: FontSize.sm,
        fontWeight: "800",
        color: Colors.black,
    },
    headerStatus: {
        fontSize: FontSize.xs,
        color: Colors.success,
        fontWeight: "600",
    },
    callBtn: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
    },

    // Ride banner
    rideBanner: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(2),
        backgroundColor: "#EEF0FF",
        paddingHorizontal: wp(4),
        paddingVertical: hp(1),
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    rideBannerText: {
        flex: 1,
        fontSize: FontSize.xs,
        fontWeight: "600",
        color: Colors.black,
    },
    etaBadge: {
        backgroundColor: Colors.primary,
        paddingHorizontal: wp(2.5),
        paddingVertical: hp(0.3),
        borderRadius: Radius.round,
    },
    etaBadgeText: {
        fontSize: hp(1.2),
        fontWeight: "800",
        color: Colors.white,
    },

    // Messages
    messagesList: {
        paddingHorizontal: wp(4),
        paddingTop: hp(2),
        paddingBottom: hp(1),
        gap: hp(0.5),
    },
    bubbleRow: {
        flexDirection: "row",
        alignItems: "flex-end",
        marginBottom: hp(0.8),
        gap: wp(2),
    },
    bubbleRowMe: {
        flexDirection: "row-reverse",
    },
    bubbleAvatarWrap: {
        width: wp(8),
        alignItems: "center",
    },
    bubbleAvatar: {
        width: wp(8),
        height: wp(8),
        borderRadius: Radius.round,
        borderWidth: 1.5,
        borderColor: Colors.primary,
    },
    bubbleAvatarPlaceholder: {
        width: wp(8),
        height: wp(8),
    },
    bubbleWrap: {
        maxWidth: wp(68),
    },
    bubbleWrapMe: {
        alignItems: "flex-end",
    },
    bubble: {
        borderRadius: Radius.xl,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.2),
    },
    bubbleOther: {
        backgroundColor: "#F4F5FC",
        borderBottomLeftRadius: Radius.xs,
    },
    bubbleMe: {
        backgroundColor: Colors.primary,
        borderBottomRightRadius: Radius.xs,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    bubbleText: {
        fontSize: FontSize.sm,
        color: Colors.black,
        fontWeight: "500",
        lineHeight: hp(2.8),
    },
    bubbleTextMe: {
        color: Colors.white,
        fontWeight: "600",
    },
    bubbleMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1),
        marginTop: hp(0.4),
        paddingHorizontal: wp(1),
    },
    bubbleMetaMe: {
        justifyContent: "flex-end",
    },
    bubbleTime: {
        fontSize: hp(1.2),
        color: Colors.textLight,
        fontWeight: "500",
    },

    // Typing indicator
    typingBubble: {
        flexDirection: "row",
        alignItems: "center",
        gap: wp(1.5),
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.xl,
        borderBottomLeftRadius: Radius.xs,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
    },
    typingDot: {
        width: wp(2),
        height: wp(2),
        borderRadius: Radius.round,
        backgroundColor: Colors.textLight,
    },

    // Quick Replies
    quickRepliesWrap: {
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingVertical: hp(1),
    },
    quickRepliesList: {
        paddingHorizontal: wp(4),
        gap: wp(2),
    },
    quickReplyChip: {
        backgroundColor: "#EEF0FF",
        borderRadius: Radius.round,
        paddingHorizontal: wp(3.5),
        paddingVertical: hp(0.8),
        borderWidth: 1.5,
        borderColor: Colors.primary + "40",
    },
    quickReplyText: {
        fontSize: FontSize.xs,
        fontWeight: "700",
        color: Colors.primary,
    },

    // Input Bar
    inputBar: {
        flexDirection: "row",
        alignItems: "flex-end",
        paddingHorizontal: wp(3),
        paddingTop: hp(1.5),
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.white,
        gap: wp(2),
    },
    quickReplyToggle: {
        width: wp(10),
        height: wp(10),
        borderRadius: Radius.round,
        backgroundColor: "#EEF0FF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: hp(0.5),
    },
    inputWrap: {
        flex: 1,
        backgroundColor: "#F4F5FC",
        borderRadius: Radius.xl,
        paddingHorizontal: wp(4),
        paddingVertical: hp(1),
        minHeight: hp(5.5),
        justifyContent: "center",
    },
    input: {
        fontSize: FontSize.sm,
        color: Colors.black,
        fontWeight: "500",
        maxHeight: hp(12),
        padding: 0,
    },
    sendBtn: {
        width: wp(11),
        height: wp(11),
        borderRadius: Radius.round,
        backgroundColor: Colors.primary,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: hp(0.5),
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
        elevation: 6,
    },
    sendBtnDisabled: {
        backgroundColor: Colors.border,
        shadowOpacity: 0,
        elevation: 0,
    },
});