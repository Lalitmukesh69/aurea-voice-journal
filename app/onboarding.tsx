import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    Check,
    ChevronLeft,
    Compass,
    Flower,
    Instagram,
    Lock,
    Search,
    Sparkles,
    Truck,
    Users
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import { VaultService } from '../services/VaultService';

/**
 * Aurea.ai - React Native Onboarding V2 (Fixed & Enhanced)
 * Implementation: Native Mobile (Expo/CLI)
 * Features: GitHub-style Grid, Discovery Step, Address Step, Voice Tuning.
 */

const { width, height } = Dimensions.get('window');

const AureaOnboardingNative = () => {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [name, setName] = useState("");
    const [discovery, setDiscovery] = useState<string | null>(null);
    const [pin, setPin] = useState(['', '', '', '', '', '']);
    const [persona, setPersona] = useState('therapist');
    const [style, setStyle] = useState(1);
    const [complexity, setComplexity] = useState(1);
    const [address, setAddress] = useState({ street: '', city: '', zip: '' });

    // Final Ceremony State
    const [gridState, setGridState] = useState(Array(30).fill(0));
    const [statusText, setStatusText] = useState("Calibrating Auri...");
    const [showBook, setShowBook] = useState(false);

    const slideAnim = useRef(new Animated.Value(0)).current;
    const pinInputRef = useRef<any>(null);

    // Auto-focus PIN input when step 1 is entered
    useEffect(() => {
        if (step === 1) {
            setTimeout(() => pinInputRef.current?.focus(), 300);
        }
    }, [step]);

    // Handle PIN input changes
    const handlePinChange = (text: string) => {
        const digits = text.replace(/[^0-9]/g, '').slice(0, 6).split('');
        const newPin = ['', '', '', '', '', ''];
        digits.forEach((d, i) => { newPin[i] = d; });
        setPin(newPin);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        // Auto-advance when all 6 digits entered
        if (digits.length === 6) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setTimeout(() => {
                slideAnim.setValue(0);
                setStep(2);
            }, 400);
        }
    };

    useEffect(() => {
        Animated.spring(slideAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        }).start();
    }, [step]);

    // GitHub Grid Logic (Step 5)
    useEffect(() => {
        if (step === 5) {
            const statuses = [
                "Binding your journal...",
                "Weaving memories...",
                "Applying the ink...",
                "Sealing the vault...",
                "Your sanctuary is ready."
            ];

            let boxIdx = 0;
            const interval = setInterval(() => {
                if (boxIdx >= 30) {
                    clearInterval(interval);
                    setStatusText(statuses[4]);
                    setShowBook(true);
                    return;
                }

                setGridState(prev => {
                    const next = [...prev];
                    next[boxIdx] = Math.random() > 0.3 ? 2 : 1;
                    return next;
                });

                const statusIdx = Math.min(statuses.length - 2, Math.floor((boxIdx / 30) * statuses.length));
                setStatusText(statuses[statusIdx]);

                boxIdx++;
            }, 50);

            return () => clearInterval(interval);
        }
    }, [step]);

    const nextStep = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        slideAnim.setValue(0);
        setStep(step + 1);
    };

    const prevStep = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        slideAnim.setValue(0);
        setStep(step - 1);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                {step > 0 && step < 5 ? (
                    <TouchableOpacity onPress={prevStep} style={styles.navBtn}>
                        <ChevronLeft size={24} color="#1A1A1A" />
                    </TouchableOpacity>
                ) : <View style={{ width: 44 }} />}

                <View style={styles.progressContainer}>
                    {[0, 1, 2, 3, 4].map((i) => (
                        <View
                            key={i}
                            style={[styles.progressDot, i <= step ? styles.progressActive : null]}
                        />
                    ))}
                </View>
                <View style={{ width: 44 }} />
            </View>

            <Animated.View style={[styles.content, {
                opacity: slideAnim,
                transform: [{
                    translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0]
                    })
                }]
            }]}>

                {/* Step 0: Discovery */}
                {step === 0 && (
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View style={styles.logoBox}>
                            <Text style={styles.logoText}>A</Text>
                        </View>
                        <Text style={styles.title}>Hello,{"\n"}Let's begin your <Text style={styles.goldItalic}>legacy.</Text></Text>

                        <Text style={styles.label}>WHAT SHOULD WE CALL YOU?</Text>
                        <TextInput
                            style={styles.underlineInput}
                            placeholder="Your Name"
                            placeholderTextColor="rgba(26,26,26,0.2)"
                            value={name}
                            onChangeText={setName}
                        />

                        <Text style={[styles.label, { marginTop: 32 }]}>WHERE DID YOU FIND US?</Text>
                        <View style={styles.gridSelection}>
                            {[
                                { id: 'ig', label: 'Instagram', icon: Instagram },
                                { id: 'ref', label: 'A Friend', icon: Users },
                                { id: 'search', label: 'Search', icon: Search },
                                { id: 'other', label: 'Manifesto', icon: Compass },
                            ].map(item => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[styles.optionCard, discovery === item.id && styles.optionCardActive]}
                                    onPress={() => { setDiscovery(item.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                                >
                                    <item.icon size={16} color={discovery === item.id ? "#D4A373" : "#999"} />
                                    <Text style={[styles.optionLabel, discovery === item.id && { color: '#1A1A1A' }]}>{item.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity
                            style={[styles.primaryBtn, (!name || !discovery) && { opacity: 0.2 }]}
                            onPress={nextStep}
                            disabled={!name || !discovery}
                        >
                            <Text style={styles.primaryBtnText}>Start the Ritual</Text>
                        </TouchableOpacity>
                    </ScrollView>
                )}

                {/* Step 1: PIN Security */}
                {step === 1 && (
                    <View style={styles.stepPane}>
                        <View style={styles.iconCirc}>
                            <Lock size={24} color="rgba(26,26,26,0.3)" />
                        </View>
                        <Text style={styles.titleCenter}>Set Your Vault Key.</Text>
                        <Text style={styles.bodyCenter}>Encryption ensures that only you hold the key to your entries.</Text>

                        {/* Hidden TextInput for keyboard */}
                        <TextInput
                            ref={pinInputRef}
                            style={{ position: 'absolute', opacity: 0, height: 0, width: 0 }}
                            keyboardType="number-pad"
                            maxLength={6}
                            value={pin.join('')}
                            onChangeText={handlePinChange}
                            autoFocus
                        />

                        <TouchableOpacity activeOpacity={1} onPress={() => pinInputRef.current?.focus()} style={styles.pinRow}>
                            {pin.map((digit, i) => (
                                <View key={i} style={[styles.pinSlot, digit ? styles.pinSlotActive : null]}>
                                    {digit ? <View style={styles.pinFilled} /> : <View style={styles.pinEmpty} />}
                                </View>
                            ))}
                        </TouchableOpacity>

                        <View style={styles.warningBox}>
                            <AlertTriangle size={14} color="#D4A373" />
                            <Text style={styles.warningText}>WARNING: We cannot recover a lost PIN.</Text>
                        </View>

                        <TouchableOpacity style={[styles.primaryBtn, pin.filter(d => d).length < 6 && { opacity: 0.2 }]} onPress={nextStep} disabled={pin.filter(d => d).length < 6}>
                            <Text style={styles.primaryBtnText}>Secure My Memories</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Step 2: Persona */}
                {step === 2 && (
                    <View style={styles.stepPane}>
                        <Text style={styles.titleCenter}>Choose Your Companion.</Text>
                        <Text style={styles.bodyCenter}>Auri will listen and guide you through your life's chapters.</Text>

                        <View style={styles.personaList}>
                            {[
                                { id: 'therapist', title: 'The Therapist', icon: Flower },
                                { id: 'stoic', title: 'The Stoic', icon: Activity },
                                { id: 'friend', title: 'The Friend', icon: Sparkles }
                            ].map((p) => (
                                <TouchableOpacity
                                    key={p.id}
                                    onPress={() => { setPersona(p.id); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
                                    style={[styles.rowCard, persona === p.id && styles.personaActive]}
                                >
                                    <p.icon size={20} color={persona === p.id ? "#D4A373" : "#999"} />
                                    <Text style={[styles.personaTitle, persona === p.id && { color: '#1A1A1A' }]}>{p.title}</Text>
                                    {persona === p.id && <Check size={16} color="#D4A373" />}
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity style={styles.primaryBtn} onPress={nextStep}>
                            <Text style={styles.primaryBtnText}>Continue</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Step 3: Address */}
                {step === 3 && (
                    <View style={styles.stepPane}>
                        <View style={[styles.iconCirc, { backgroundColor: '#fffaf5' }]}>
                            <Truck size={24} color="#D4A373" />
                        </View>
                        <Text style={styles.titleCenter}>The Physical Legacy.</Text>
                        <Text style={styles.bodyCenter}>When you complete 365 entries, we print your hardcover Life Book. Where should we send it?</Text>

                        <View style={styles.addressForm}>
                            <TextInput style={styles.addressInput} placeholder="Street Address" placeholderTextColor="#999" value={address.street} onChangeText={(t) => setAddress(prev => ({ ...prev, street: t }))} />
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <TextInput style={[styles.addressInput, { flex: 1 }]} placeholder="City" placeholderTextColor="#999" value={address.city} onChangeText={(t) => setAddress(prev => ({ ...prev, city: t }))} />
                                <TextInput style={[styles.addressInput, { flex: 1 }]} placeholder="Zip Code" placeholderTextColor="#999" value={address.zip} onChangeText={(t) => setAddress(prev => ({ ...prev, zip: t }))} />
                            </View>
                        </View>

                        <TouchableOpacity style={styles.primaryBtn} onPress={nextStep}>
                            <Text style={styles.primaryBtnText}>Confirm Destination</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={nextStep} style={styles.skipBtn}>
                            <Text style={styles.skipText}>SKIP FOR NOW</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Step 4: Voice Tuning */}
                {step === 4 && (
                    <View style={styles.stepPane}>
                        <Text style={styles.titleCenter}>Tuning the Ghostwriter.</Text>
                        <Text style={styles.bodyCenter}>Refine how your spoken words become ink on the page.</Text>

                        <View style={styles.previewBox}>
                            <Text style={styles.previewText}>"I took a long walk by the river today, feeling much lighter."</Text>
                        </View>

                        <View style={styles.tuningSection}>
                            <View style={styles.tuningRow}>
                                <Text style={styles.label}>WRITING STYLE</Text>
                                <View style={styles.segmentedControl}>
                                    <TouchableOpacity style={[styles.segBtn, style === 0 && styles.segActive]} onPress={() => setStyle(0)}><Text style={[styles.segText, style === 0 && styles.segTextActive]}>Concise</Text></TouchableOpacity>
                                    <TouchableOpacity style={[styles.segBtn, style === 1 && styles.segActive]} onPress={() => setStyle(1)}><Text style={[styles.segText, style === 1 && styles.segTextActive]}>Natural</Text></TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.primaryBtn} onPress={nextStep}>
                            <Text style={styles.primaryBtnText}>Save Tuning</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Step 5: Final Ceremony (Box Grid) */}
                {step === 5 && (
                    <View style={[styles.stepPane, { alignItems: 'center', justifyContent: 'center' }]}>
                        <View style={styles.visualStage}>
                            {showBook ? (
                                <Animated.View style={styles.miniBook}>
                                    <Text style={styles.miniBookTitle}>{name.split(' ')[0]}'s Story</Text>
                                </Animated.View>
                            ) : (
                                <View style={styles.gridWrapper}>
                                    {gridState.map((val: number, i: number) => (
                                        <View
                                            key={i}
                                            style={[
                                                styles.gridBox,
                                                val === 1 && { backgroundColor: '#D4A373' },
                                                val === 2 && { backgroundColor: '#1A1A1A' }
                                            ]}
                                        />
                                    ))}
                                </View>
                            )}
                        </View>

                        <Text style={styles.ceremonyTitle}>{statusText}</Text>
                        <Text style={styles.monoSub}>SECURE VAULT ESTABLISHED</Text>

                        {showBook && (
                            <TouchableOpacity style={[styles.primaryBtn, { width: '100%', marginTop: 60 }]} onPress={async () => {
                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                try {
                                    const { data: { user } } = await supabase.auth.getUser();
                                    if (user) {
                                        // Hash PIN using VaultService
                                        const pinString = pin.join('');
                                        if (pinString.length === 6) {
                                            await VaultService.initializeVault(pinString);
                                        }
                                        // Save profile data to Supabase
                                        const styleMap = ['concise', 'natural'];
                                        await supabase.from('profiles').update({
                                            full_name: name,
                                            auri_persona: persona,
                                            writing_style: styleMap[style] || 'natural',
                                            writing_complexity: complexity,
                                            shipping_address_line1: address.street || null,
                                            shipping_city: address.city || null,
                                            shipping_zip: address.zip || null,
                                            onboarding_completed: true,
                                        }).eq('user_id', user.id);
                                    }
                                } catch (err) {
                                    console.error('Profile save error:', err);
                                }
                                router.replace('/(tabs)');
                            }}>
                                <Text style={styles.primaryBtnText}>Enter the Sanctuary</Text>
                                <ArrowRight size={20} color="#FFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                )}

            </Animated.View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F0E9' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10 },
    navBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    progressContainer: { flexDirection: 'row', gap: 6 },
    progressDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(26,26,26,0.1)' },
    progressActive: { backgroundColor: '#D4A373', width: 24 },

    content: { flex: 1, paddingHorizontal: 32, paddingTop: 40 },
    stepPane: { width: '100%' },

    logoBox: { width: 56, height: 56, backgroundColor: '#1A1A1A', borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 24, transform: [{ rotate: '3deg' }] },
    logoText: { color: '#FFF', fontSize: 28, fontWeight: 'bold', fontStyle: 'italic' },

    title: { fontSize: 40, color: '#1A1A1A', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif', lineHeight: 46 },
    titleCenter: { textAlign: 'center', fontSize: 32, color: '#1A1A1A', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },
    goldItalic: { fontStyle: 'italic', color: '#D4A373' },
    label: { fontSize: 10, fontWeight: '800', color: 'rgba(26,26,26,0.4)', letterSpacing: 1.5, marginBottom: 12 },

    underlineInput: { borderBottomWidth: 1, borderBottomColor: 'rgba(26,26,26,0.1)', paddingVertical: 12, fontSize: 24, color: '#1A1A1A', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },

    gridSelection: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 40 },
    optionCard: { padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(26,26,26,0.05)', flexDirection: 'row', alignItems: 'center', gap: 10, width: '47%' },
    optionCardActive: { borderColor: '#D4A373', backgroundColor: '#FFF' },
    optionLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(26,26,26,0.5)' },

    primaryBtn: { backgroundColor: '#1A1A1A', paddingVertical: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 24, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    primaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },

    iconCirc: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFF', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(26,26,26,0.05)' },
    bodyCenter: { textAlign: 'center', fontSize: 14, color: 'rgba(26,26,26,0.5)', marginTop: 8, marginBottom: 32, lineHeight: 20 },

    pinRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
    pinSlot: { width: 32, height: 40, borderBottomWidth: 2, borderBottomColor: 'rgba(26,26,26,0.1)', alignItems: 'center', justifyContent: 'center' },
    pinSlotActive: { borderBottomColor: '#D4A373' },
    pinFilled: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#1A1A1A' },
    pinEmpty: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(26,26,26,0.05)' },
    warningBox: { backgroundColor: 'rgba(26,26,26,0.03)', padding: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 40 },
    warningText: { fontSize: 10, fontWeight: '800', color: 'rgba(26,26,26,0.3)', letterSpacing: 0.5 },

    personaList: { gap: 12 },
    rowCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(26,26,26,0.05)', flexDirection: 'row', alignItems: 'center', gap: 16 },
    personaActive: { borderColor: '#D4A373', backgroundColor: '#fffaf5' },
    personaTitle: { fontSize: 18, color: 'rgba(26,26,26,0.4)', fontWeight: '600' },

    addressForm: { gap: 12 },
    addressInput: { borderBottomWidth: 1, borderBottomColor: 'rgba(26,26,26,0.1)', paddingVertical: 14, fontSize: 16, color: '#1A1A1A' },
    skipBtn: { alignSelf: 'center', marginTop: 16 },
    skipText: { fontSize: 10, color: '#999', fontWeight: '800' },

    previewBox: { backgroundColor: '#FFF', padding: 24, borderRadius: 20, borderWidth: 1, borderColor: '#D4A37330', borderLeftWidth: 4, borderLeftColor: '#D4A373', marginBottom: 32 },
    previewText: { fontSize: 18, color: '#1A1A1A', fontStyle: 'italic', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },
    tuningSection: { gap: 16 },
    tuningRow: { gap: 8 },
    segmentedControl: { flexDirection: 'row', backgroundColor: 'rgba(26,26,26,0.05)', padding: 4, borderRadius: 10 },
    segBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
    segActive: { backgroundColor: '#FFF' },
    segText: { fontSize: 11, fontWeight: '700', color: '#999' },
    segTextActive: { color: '#1A1A1A' },

    // Final Ceremony
    visualStage: { height: 240, width: '100%', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    gridWrapper: { flexDirection: 'row', flexWrap: 'wrap', width: 210, gap: 10, justifyContent: 'center' },
    gridBox: { width: 24, height: 24, backgroundColor: 'rgba(26,26,26,0.05)', borderRadius: 4 },
    miniBook: { width: 120, height: 170, backgroundColor: '#4A5D4F', borderRadius: 4, borderTopRightRadius: 10, borderBottomRightRadius: 10, padding: 16, justifyContent: 'center', shadowOpacity: 0.3, shadowRadius: 20, elevation: 15 },
    miniBookTitle: { fontSize: 16, color: '#D4A373', textAlign: 'center', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif', borderBottomWidth: 1, borderBottomColor: '#D4A37330', paddingBottom: 10 },
    ceremonyTitle: { fontSize: 32, color: '#1A1A1A', textAlign: 'center', fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif' },
    monoSub: { fontSize: 9, color: 'rgba(26, 26, 26, 0.3)', fontWeight: '800', textAlign: 'center', marginTop: 10, letterSpacing: 2 }
});

export default AureaOnboardingNative;