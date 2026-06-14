import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Mail, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../components/Toast';
import { useAuth } from '../hooks/useAuth';

/**
 * Aurea.ai – Sign-In Screen (Email OTP + Google)
 *
 * Primary action: Enter email → Send OTP → navigate to OTP verify screen.
 * Secondary action: Continue with Google.
 */

const { width, height } = Dimensions.get('window');

const AureaSignInNative = () => {
    const router = useRouter();
    const { signInWithGoogle, sendOtp } = useAuth();
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [email, setEmail] = useState('');
    const emailInputRef = useRef<TextInput>(null);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;
    const sendBtnScale = useRef(new Animated.Value(1)).current;
    const googleBtnScale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            })
        ]).start();

        // Auto-focus email input with slight delay for animation
        setTimeout(() => emailInputRef.current?.focus(), 500);
    }, []);

    const validateEmail = (value: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    };

    const triggerShake = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 4, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    const handleSendOtp = async () => {
        if (!email.trim()) {
            triggerShake();
            showToast('warning', 'Email Required', 'Please enter your email address.');
            return;
        }
        if (!validateEmail(email)) {
            triggerShake();
            showToast('error', 'Invalid Email', 'Please enter a valid email address.');
            return;
        }

        console.log('[SignIn] Sending OTP to:', email.trim());
        setIsLoading(true);

        try {
            Keyboard.dismiss();
            console.log('[SignIn] Calling sendOtp...');
            const { error } = await sendOtp(email.trim());
            console.log('[SignIn] sendOtp returned, error:', error);

            if (error) {
                showToast('error', 'OTP Failed', error.message || 'Could not send OTP. Please try again.');
                return;
            }

            showToast('success', 'Code Sent!', `Check your inbox at ${email.trim()}`);
            router.push({ pathname: '/otp-verify', params: { email: email.trim() } });
        } catch (err: any) {
            console.error('[SignIn] handleSendOtp catch:', err);
            showToast('error', 'Error', err.message || 'Something went wrong. Please try again.');
        } finally {
            console.log('[SignIn] Setting isLoading to false');
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setIsGoogleLoading(true);
        try {
            const { data, error } = await signInWithGoogle();

            // User cancelled — silent return (no error shown)
            if (!data && !error) {
                return;
            }

            if (error) {
                showToast('error', 'Google Sign-In Failed', error.message || 'An error occurred during sign in.');
                return;
            }

            // Navigation is handled by auth state listener via splash/layout
            // After signInWithIdToken succeeds, onAuthStateChange fires,
            // and the splash screen's session check will route the user.
        } catch (err: any) {
            showToast('error', 'Error', err.message || 'Something went wrong.');
        } finally {
            setIsGoogleLoading(false);
        }
    };

    const isEmailValid = validateEmail(email);
    const anyLoading = isLoading || isGoogleLoading;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Visual Header Decoration */}
            <View style={styles.headerDecoration} />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Content */}
                    <View style={styles.content}>
                        <View style={styles.brandSection}>
                            <View style={styles.logoBox}>
                                <Text style={styles.logoText}>A</Text>
                            </View>
                            <Text style={styles.title}>
                                {'Welcome Back,\n'}
                                <Text style={styles.titleItalic}>Storyteller.</Text>
                            </Text>
                            <Text style={styles.subtitle}>
                                Your sanctuary for clarity and preserved legacy.
                            </Text>
                        </View>

                        {/* Auth Group */}
                        <Animated.View style={[
                            styles.authGroup,
                            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
                        ]}>
                            {/* Step Indicator */}
                            <View style={styles.stepIndicator}>
                                <View style={[styles.stepDot, styles.stepDotActive]} />
                                <View style={styles.stepLine} />
                                <View style={styles.stepDot} />
                            </View>
                            <Text style={styles.stepText}>STEP 1 OF 2</Text>

                            {/* Email Input */}
                            <Animated.View style={[
                                styles.inputContainer,
                                { transform: [{ translateX: shakeAnim }] }
                            ]}>
                                <Mail size={18} color="rgba(26, 26, 26, 0.3)" style={styles.inputIcon} />
                                <TextInput
                                    ref={emailInputRef}
                                    style={styles.input}
                                    placeholder="Enter your email address"
                                    placeholderTextColor="rgba(26, 26, 26, 0.3)"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="email"
                                    textContentType="emailAddress"
                                    editable={!anyLoading}
                                    returnKeyType="go"
                                    onSubmitEditing={handleSendOtp}
                                    accessibilityLabel="Email address input"
                                />
                            </Animated.View>

                            {/* Send OTP Button */}
                            <Pressable
                                style={({ pressed }) => [
                                    styles.sendOtpBtn,
                                    anyLoading && styles.btnDisabled,
                                    !isEmailValid && !isLoading && styles.btnDisabled,
                                ]}
                                onPressIn={() => {
                                    Animated.spring(sendBtnScale, {
                                        toValue: 0.97,
                                        useNativeDriver: true,
                                    }).start();
                                }}
                                onPressOut={() => {
                                    Animated.spring(sendBtnScale, {
                                        toValue: 1,
                                        useNativeDriver: true,
                                    }).start();
                                }}
                                onPress={handleSendOtp}
                                disabled={anyLoading}
                                accessibilityLabel="Send verification code"
                                accessibilityRole="button"
                            >
                                <Animated.View style={[
                                    styles.sendOtpInner,
                                    { transform: [{ scale: sendBtnScale }] }
                                ]}>
                                    {isLoading ? (
                                        <ActivityIndicator size="small" color="#F2F0E9" />
                                    ) : (
                                        <Text style={styles.sendOtpText}>Send Code</Text>
                                    )}
                                </Animated.View>
                            </Pressable>

                            {/* Divider */}
                            <View style={styles.dividerRow}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>OR</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            {/* Google Sign-In Button */}
                            <Pressable
                                style={styles.googleBtn}
                                onPressIn={() => {
                                    Animated.spring(googleBtnScale, {
                                        toValue: 0.97,
                                        useNativeDriver: true,
                                    }).start();
                                }}
                                onPressOut={() => {
                                    Animated.spring(googleBtnScale, {
                                        toValue: 1,
                                        useNativeDriver: true,
                                    }).start();
                                }}
                                onPress={handleGoogleSignIn}
                                disabled={anyLoading}
                                accessibilityLabel="Continue with Google"
                                accessibilityRole="button"
                            >
                                <Animated.View style={[
                                    styles.googleBtnInner,
                                    { transform: [{ scale: googleBtnScale }] }
                                ]}>
                                    {isGoogleLoading ? (
                                        <ActivityIndicator size="small" color="#1A1A1A" />
                                    ) : (
                                        <>
                                            <View style={styles.googleIconPlaceholder}>
                                                <Text style={styles.googleG}>G</Text>
                                            </View>
                                            <Text style={styles.googleBtnText}>Continue with Google</Text>
                                        </>
                                    )}
                                </Animated.View>
                            </Pressable>

                            <View style={styles.footer}>
                                <View style={styles.securityRow}>
                                    <ShieldCheck size={14} color="rgba(26, 26, 26, 0.3)" />
                                    <Text style={styles.securityText}>END-TO-END ENCRYPTED</Text>
                                </View>

                                <View style={styles.linksRow}>
                                    <Pressable accessibilityRole="link"><Text style={styles.linkText}>Terms</Text></Pressable>
                                    <View style={styles.dot} />
                                    <Pressable accessibilityRole="link"><Text style={styles.linkText}>Privacy</Text></Pressable>
                                </View>
                            </View>
                        </Animated.View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F0E9',
    },
    headerDecoration: {
        position: 'absolute',
        top: -height * 0.1,
        left: -width * 0.2,
        width: width * 1.4,
        height: height * 0.5,
        backgroundColor: 'rgba(212, 163, 115, 0.1)',
        borderRadius: 500,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 40,
        justifyContent: 'space-between',
    },
    brandSection: {
        marginTop: 80,
    },
    logoBox: {
        width: 48,
        height: 48,
        backgroundColor: '#1A1A1A',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        transform: [{ rotate: '3deg' }],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    logoText: {
        color: '#F2F0E9',
        fontSize: 24,
        fontWeight: 'bold',
        fontStyle: 'italic',
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
    },
    title: {
        fontSize: 48,
        color: '#1A1A1A',
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
        lineHeight: 52,
    },
    titleItalic: {
        fontStyle: 'italic',
        color: '#D4A373',
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(26, 26, 26, 0.6)',
        marginTop: 16,
        fontWeight: '300',
        lineHeight: 26,
        maxWidth: 260,
    },
    authGroup: {
        marginBottom: 40,
    },
    // Step Indicator
    stepIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    stepDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(26, 26, 26, 0.1)',
    },
    stepDotActive: {
        backgroundColor: '#D4A373',
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    stepLine: {
        width: 24,
        height: 2,
        backgroundColor: 'rgba(26, 26, 26, 0.08)',
        marginHorizontal: 6,
    },
    stepText: {
        textAlign: 'center',
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 2,
        color: 'rgba(26, 26, 26, 0.25)',
        marginBottom: 16,
    },
    // Email input
    inputContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(26, 26, 26, 0.08)',
        marginBottom: 12,
        paddingHorizontal: 16,
        height: 52,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#1A1A1A',
    },
    // Send OTP button
    sendOtpBtn: {
        marginTop: 4,
    },
    sendOtpInner: {
        backgroundColor: '#1A1A1A',
        height: 52,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnDisabled: {
        opacity: 0.5,
    },
    sendOtpText: {
        color: '#F2F0E9',
        fontSize: 16,
        fontWeight: '700',
    },
    // Divider
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(26, 26, 26, 0.08)',
    },
    dividerText: {
        marginHorizontal: 12,
        fontSize: 11,
        color: 'rgba(26, 26, 26, 0.3)',
        fontWeight: '700',
        letterSpacing: 1,
    },
    // Google button
    googleBtn: {},
    googleBtnInner: {
        backgroundColor: '#FFFFFF',
        height: 56,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(26, 26, 26, 0.05)',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    googleIconPlaceholder: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#F2F0E9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    googleG: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    googleBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    footer: {
        marginTop: 40,
        alignItems: 'center',
        paddingTop: 32,
        borderTopWidth: 1,
        borderTopColor: 'rgba(26, 26, 26, 0.05)',
    },
    securityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    securityText: {
        fontSize: 9,
        color: 'rgba(26, 26, 26, 0.3)',
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    linksRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        opacity: 0.4,
    },
    linkText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#1A1A1A',
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 2,
        backgroundColor: '#1A1A1A',
    }
});

export default AureaSignInNative;