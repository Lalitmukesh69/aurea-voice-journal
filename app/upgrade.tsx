import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
    Activity,
    ArrowRight,
    Check,
    ChevronLeft,
    Headphones,
    History,
    Mic,
    Printer,
    ShieldCheck,
    Smartphone,
    Star,
    Ticket,
    Volume2,
    Zap
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Aurea.ai - React Native Upgrade Screen (v4.5)
 * Implementation: Native Mobile (Expo/CLI)
 * Focus: High-Conversion Hierarchy, Micro-Animations, Detailed Tier Comparison
 */

const { width } = Dimensions.get('window');

const AureaUpgradeNative = () => {
    const router = useRouter();
    const [billingCycle, setBillingCycle] = useState('yearly');

    // Animation State
    const shimmerAnim = useRef(new Animated.Value(0)).current;
    const badgePulse = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // 1. Shimmer Light Sweep Loop
        Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 4000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        // 2. Breathing Badge Effect
        Animated.loop(
            Animated.sequence([
                Animated.timing(badgePulse, { toValue: 1.15, duration: 1500, useNativeDriver: true }),
                Animated.timing(badgePulse, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start();
    }, []);

    const shimmerTranslate = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-width, width],
    });

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
                    <ChevronLeft size={24} color="rgba(26,26,26,0.4)" />
                </TouchableOpacity>
                <Text style={styles.headerLabel}>MEMBERSHIP</Text>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>

                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <Text style={styles.title}>
                        Secure your{"\n"}<Text style={styles.goldItalic}>forever.</Text>
                    </Text>
                    <Text style={styles.socialProof}>Join 14,000+ Storykeepers</Text>
                </View>

                {/* Animated Billing Toggle */}
                <View style={styles.toggleContainer}>
                    <View style={styles.toggleTrack}>
                        <TouchableOpacity
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setBillingCycle('monthly'); }}
                            style={[styles.toggleBtn, billingCycle === 'monthly' && styles.toggleActive]}
                        >
                            <Text style={[styles.toggleText, billingCycle === 'monthly' && styles.toggleTextActive]}>MONTHLY</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setBillingCycle('yearly'); }}
                            style={[styles.toggleBtn, billingCycle === 'yearly' && styles.toggleActive]}
                        >
                            <Text style={[styles.toggleText, billingCycle === 'yearly' && styles.toggleTextActive]}>YEARLY</Text>
                        </TouchableOpacity>
                    </View>
                    {billingCycle === 'yearly' && (
                        <Text style={styles.saveBadge}>SAVE 20%</Text>
                    )}
                </View>

                {/* --- TIER 1: LEGACY (HERO CHOICE) --- */}
                <View style={styles.legacyCard}>
                    {/* Shimmer Effect Overlay */}
                    <Animated.View style={[styles.shimmerLayer, { transform: [{ translateX: shimmerTranslate }, { skewX: '-20deg' }] }]} />

                    <View style={styles.cardHeader}>
                        <View>
                            <View style={styles.badgeRow}>
                                <Animated.View style={{ transform: [{ scale: badgePulse }] }}>
                                    <View style={styles.popularBadge}>
                                        <Text style={styles.popularLabel}>BEST FOR STORYTELLERS</Text>
                                    </View>
                                </Animated.View>
                            </View>
                            <Text style={styles.legacyTitle}>Legacy Plan</Text>
                        </View>
                        <View style={styles.priceBox}>
                            <Text style={styles.legacyPrice}>
                                {billingCycle === 'yearly' ? '$9.99' : '$12.99'}
                                <Text style={styles.priceSubLight}>/MO</Text>
                            </Text>
                        </View>
                    </View>

                    <View style={styles.featuresList}>
                        {[
                            { icon: Star, text: "Unlimited Memory Archive", bold: true },
                            { icon: Printer, text: "Customize & Print Life Book" },
                            { icon: Headphones, text: "3h Priority Team Support" },
                            { icon: Zap, text: "Early Access Features" },
                            { icon: Smartphone, text: "App Icon Customization" },
                            { icon: Volume2, text: "Custom Notification Sounds" }
                        ].map((f, i) => (
                            <View key={i} style={styles.featureRow}>
                                <View style={[styles.checkCirc, { backgroundColor: f.bold ? '#D4A37320' : 'rgba(255,255,255,0.05)' }]}>
                                    <Check size={10} color={f.bold ? "#D4A373" : "rgba(255,255,255,0.4)"} strokeWidth={4} />
                                </View>
                                <Text style={[styles.featureText, f.bold && { color: '#FFF', fontWeight: '600' }]}>{f.text}</Text>
                            </View>
                        ))}
                    </View>

                    <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}>
                        <Text style={styles.primaryBtnText}>Start Your Legacy</Text>
                        <ArrowRight size={20} color="#1A1A1A" />
                    </TouchableOpacity>
                </View>

                {/* --- TIER 2: 3-MONTH SPRINT --- */}
                <View style={styles.sprintCard}>
                    <View style={styles.sprintHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Ticket size={16} color="#6366f1" />
                            <Text style={styles.sprintLabel}>LIMITED OFFER</Text>
                        </View>
                        <Text style={styles.sprintPrice}>$29.99<Text style={{ fontSize: 10, opacity: 0.4 }}> /PASS</Text></Text>
                    </View>
                    <Text style={styles.sprintTitle}>3-Month Sprint</Text>
                    <Text style={styles.sprintDesc}>Build a habit. Finish your first physical book.</Text>

                    <TouchableOpacity style={styles.indigoBtn} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                        <Text style={styles.indigoBtnText}>Join the Challenge</Text>
                    </TouchableOpacity>
                </View>

                {/* --- TIER 3: REFLECT (BASIC) --- */}
                <View style={styles.reflectCard}>
                    <View style={styles.reflectRow}>
                        <View>
                            <Text style={styles.tierLabel}>BASIC ACCESS</Text>
                            <Text style={styles.reflectTitle}>Reflect</Text>
                        </View>
                        <Text style={styles.reflectPrice}>
                            {billingCycle === 'yearly' ? '$3.99' : '$4.99'}
                            <Text style={{ fontSize: 12, opacity: 0.3 }}> /MO</Text>
                        </Text>
                    </View>

                    <View style={styles.reflectFeatures}>
                        {[
                            { icon: History, text: "7-Day Memory Archive" },
                            { icon: Mic, text: "Unlimited Voice Capture" },
                            { icon: Activity, text: "Basic Sentiment Insights" }
                        ].map((f, i) => (
                            <View key={i} style={styles.featureRowSmall}>
                                <Check size={12} color="rgba(26,26,26,0.2)" />
                                <Text style={styles.featureTextSmall}>{f.text}</Text>
                            </View>
                        ))}
                    </View>

                    <TouchableOpacity style={styles.outlineBtnSmall} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}><Text style={styles.outlineBtnTextSmall}>SELECT REFLECT</Text></TouchableOpacity>
                </View>

                {/* Trust & Security Footer */}
                <View style={styles.footer}>
                    <View style={styles.trustRow}>
                        <ShieldCheck size={14} color="rgba(26,26,26,0.3)" />
                        <Text style={styles.trustText}>30-DAY MONEY BACK GUARANTEE</Text>
                    </View>
                    <Text style={styles.finePrint}>SECURE STRIPE CHECKOUT • CANCEL ANYTIME</Text>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F0E9' },
    scrollView: { flex: 1 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10 },
    headerLabel: { fontSize: 9, fontWeight: '800', color: '#D4A373', letterSpacing: 2, fontFamily: Platform.OS === 'ios' ? 'JetBrains Mono' : 'monospace' },
    backBtn: { padding: 12 },

    heroSection: { alignItems: 'center', paddingHorizontal: 40, marginTop: 10 },
    title: { fontSize: 44, color: '#1A1A1A', textAlign: 'center', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif', lineHeight: 48 },
    goldItalic: { fontStyle: 'italic', color: '#D4A373' },
    socialProof: { fontSize: 10, color: 'rgba(26,26,26,0.4)', fontWeight: '800', letterSpacing: 1.5, marginTop: 8, textTransform: 'uppercase' },

    toggleContainer: { alignItems: 'center', marginVertical: 24 },
    toggleTrack: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.05)', padding: 4, borderRadius: 24, width: 240 },
    toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 20 },
    toggleActive: { backgroundColor: '#FFF', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
    toggleText: { fontSize: 10, fontWeight: '800', color: '#BBB' },
    toggleTextActive: { color: '#1A1A1A' },
    saveBadge: { fontSize: 9, fontWeight: '900', color: '#D4A373', marginTop: 10 },

    // Legacy Card
    legacyCard: { backgroundColor: '#1A1A1A', marginHorizontal: 20, borderRadius: 32, padding: 28, overflow: 'hidden', elevation: 8, shadowColor: '#D4A373', shadowOpacity: 0.1, shadowRadius: 20 },
    shimmerLayer: { position: 'absolute', top: 0, bottom: 0, width: width, backgroundColor: 'rgba(255,255,255,0.04)' },
    badgeRow: { marginBottom: 4 },
    popularBadge: { backgroundColor: '#D4A373', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    popularLabel: { fontSize: 8, fontWeight: '900', color: '#FFF', letterSpacing: 0.5 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
    legacyTitle: { fontSize: 36, color: '#F2F0E9', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif', marginTop: 4 },
    priceBox: {},
    legacyPrice: { color: '#F2F0E9', fontSize: 32, fontWeight: 'bold' },
    priceSubLight: { fontSize: 12, opacity: 0.4 },

    featuresList: { gap: 14, marginVertical: 24 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    checkCirc: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    featureText: { color: '#FFF', fontSize: 13, opacity: 0.6 },

    primaryBtn: { backgroundColor: '#D4A373', paddingVertical: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },

    // Sprint Card
    sprintCard: { backgroundColor: '#2d3436', marginHorizontal: 20, borderRadius: 24, padding: 24, marginTop: 16, borderLeftWidth: 4, borderLeftColor: '#6366f1' },
    sprintHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    sprintLabel: { fontSize: 9, fontWeight: '900', color: '#6366f1', marginLeft: 6, letterSpacing: 1 },
    sprintPrice: { color: '#FFF', fontSize: 24, fontWeight: '700' },
    sprintTitle: { color: '#FFF', fontSize: 24, fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },
    sprintDesc: { color: '#FFF', opacity: 0.4, fontSize: 12, fontStyle: 'italic', marginBottom: 20 },
    indigoBtn: { backgroundColor: 'rgba(255,255,255,0.08)', paddingVertical: 14, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    indigoBtnText: { color: '#FFF', fontSize: 13, fontWeight: '800' },

    // Reflect Card
    reflectCard: { backgroundColor: '#FFF', marginHorizontal: 20, marginTop: 16, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', opacity: 0.7 },
    reflectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    tierLabel: { fontSize: 9, color: 'rgba(0,0,0,0.3)', fontWeight: '800', letterSpacing: 1 },
    reflectTitle: { fontSize: 24, color: '#1A1A1A', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },
    reflectPrice: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
    reflectFeatures: { marginTop: 16, gap: 8, marginBottom: 20 },
    featureRowSmall: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    featureTextSmall: { fontSize: 12, color: 'rgba(0,0,0,0.5)' },
    outlineBtnSmall: { borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
    outlineBtnTextSmall: { fontSize: 10, fontWeight: '900', color: 'rgba(0,0,0,0.3)' },

    footer: { alignItems: 'center', marginTop: 40, opacity: 0.5 },
    trustRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
    trustText: { fontSize: 9, fontWeight: '800', color: 'rgba(26,26,26,0.4)', letterSpacing: 0.5 },
    finePrint: { fontSize: 8, fontWeight: '800', color: 'rgba(26,26,26,0.2)', letterSpacing: 1 }
});

export default AureaUpgradeNative;