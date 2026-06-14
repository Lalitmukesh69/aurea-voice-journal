import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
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
 * Aurea.ai – OTP Verification Screen
 *
 * 6-digit OTP input with auto-focus, auto-submit, iOS autofill,
 * resend cooldown, haptic feedback, and beautiful error states.
 */

const { width, height } = Dimensions.get('window');
const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds per PRD

export default function OtpVerifyScreen() {
    const router = useRouter();
    const { email } = useLocalSearchParams<{ email: string }>();
    const { verifyOtp, sendOtp } = useAuth();
    const { showToast } = useToast();

    const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
    const [errorMessage, setErrorMessage] = useState('');
    const [failedAttempts, setFailedAttempts] = useState(0);

    const inputRefs = useRef<(TextInput | null)[]>([]);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;
    const verifyBtnScale = useRef(new Animated.Value(1)).current;

    // Entrance animation + auto-focus
    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            })
        ]).start();

        // Auto-focus first input
        setTimeout(() => inputRefs.current[0]?.focus(), 400);
    }, []);

    // Countdown timer for resend
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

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

    const handleOtpChange = (value: string, index: number) => {
        // Only allow digits
        const digit = value.replace(/[^0-9]/g, '');
        if (digit.length > 1) {
            // Handle paste: distribute digits across boxes
            const digits = digit.split('').slice(0, OTP_LENGTH);
            const newOtp = [...otp];
            digits.forEach((d, i) => {
                if (index + i < OTP_LENGTH) {
                    newOtp[index + i] = d;
                }
            });
            setOtp(newOtp);
            setErrorMessage('');
            const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();

            // Auto-verify if all digits filled
            if (newOtp.every(d => d !== '')) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleVerify(newOtp.join(''));
            }
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = digit;
        setOtp(newOtp);
        setErrorMessage('');

        // Auto-advance to next box
        if (digit && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-verify when all boxes are filled (6th digit entered)
        if (digit && index === OTP_LENGTH - 1 && newOtp.every(d => d !== '')) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleVerify(newOtp.join(''));
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (code?: string) => {
        const otpCode = code || otp.join('');
        if (otpCode.length !== OTP_LENGTH) {
            setErrorMessage('Please enter the complete 6-digit code.');
            return;
        }

        Keyboard.dismiss();
        setIsVerifying(true);
        setErrorMessage('');

        try {
            const { error } = await verifyOtp(email!, otpCode);
            if (error) {
                setFailedAttempts(prev => prev + 1);
                const msg = error.message?.toLowerCase() || '';
                if (msg.includes('expired')) {
                    setErrorMessage('Code has expired. Please request a new one.');
                } else {
                    setErrorMessage('Incorrect code. Please try again.');
                }
                triggerShake();
                // Clear the OTP boxes on error and refocus first box
                setOtp(Array(OTP_LENGTH).fill(''));
                setTimeout(() => inputRefs.current[0]?.focus(), 100);
                return;
            }

            // Success — haptic feedback
            // Navigation is handled reactively by the NavigationGuard
            // in _layout.tsx once the auth state updates via onAuthStateChange.
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (err: any) {
            setErrorMessage(err.message || 'Verification failed. Please try again.');
            triggerShake();
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResendOtp = async () => {
        if (cooldown > 0) return;

        setIsResending(true);
        setErrorMessage('');

        try {
            const { error } = await sendOtp(email!);
            if (error) {
                showToast('error', 'Resend Failed', error.message || 'Could not resend OTP.');
                return;
            }
            setCooldown(RESEND_COOLDOWN);
            setFailedAttempts(0);
            showToast('success', 'Code Resent!', `New code sent to ${maskedEmail}`);
        } catch (err: any) {
            showToast('error', 'Error', err.message || 'Something went wrong.');
        } finally {
            setIsResending(false);
        }
    };

    const maskedEmail = email
        ? email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + '*'.repeat(b.length) + c)
        : '';

    const formatCooldown = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Background decoration */}
            <View style={styles.headerDecoration} />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.content}>
                    {/* Back Button */}
                    <Pressable
                        style={styles.backBtn}
                        onPress={() => router.back()}
                        accessibilityLabel="Go back"
                        accessibilityRole="button"
                    >
                        <ArrowLeft size={20} color="#1A1A1A" />
                    </Pressable>

                    {/* Header */}
                    <Animated.View style={[
                        styles.headerSection,
                        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
                    ]}>
                        <View style={styles.iconContainer}>
                            <ShieldCheck size={28} color="#D4A373" />
                        </View>

                        {/* Step Indicator */}
                        <View style={styles.stepIndicator}>
                            <View style={styles.stepDot} />
                            <View style={styles.stepLine} />
                            <View style={[styles.stepDot, styles.stepDotActive]} />
                        </View>
                        <Text style={styles.stepText}>STEP 2 OF 2</Text>

                        <Text style={styles.title}>Verify Your{'\n'}
                            <Text style={styles.titleItalic}>Email.</Text>
                        </Text>
                        <Text style={styles.subtitle}>
                            We sent a 6-digit code to{'\n'}
                            <Text style={styles.emailHighlight}>{maskedEmail}</Text>
                        </Text>
                        <Text style={styles.expiryNote}>Code expires in 60 minutes</Text>
                    </Animated.View>

                    {/* OTP Input Boxes */}
                    <Animated.View style={[
                        styles.otpSection,
                        { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { translateX: shakeAnim }] }
                    ]}>
                        <View style={styles.otpRow}>
                            {otp.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={(ref) => { inputRefs.current[index] = ref; }}
                                    style={[
                                        styles.otpBox,
                                        digit ? styles.otpBoxFilled : null,
                                        errorMessage ? styles.otpBoxError : null,
                                    ]}
                                    value={digit}
                                    onChangeText={(val) => handleOtpChange(val, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    keyboardType="number-pad"
                                    maxLength={index === 0 ? OTP_LENGTH : 1}
                                    editable={!isVerifying}
                                    selectTextOnFocus
                                    caretHidden
                                    textContentType="oneTimeCode"
                                    autoComplete="one-time-code"
                                    accessibilityLabel={`Digit ${index + 1} of ${OTP_LENGTH}`}
                                />
                            ))}
                        </View>

                        {/* Error Message */}
                        {errorMessage ? (
                            <Text style={styles.errorText} accessibilityLiveRegion="polite">
                                {errorMessage}
                            </Text>
                        ) : null}

                        {/* Verify Button */}
                        <Pressable
                            style={[styles.verifyBtn, isVerifying && { opacity: 0.6 }]}
                            onPressIn={() => {
                                Animated.spring(verifyBtnScale, {
                                    toValue: 0.97,
                                    useNativeDriver: true,
                                }).start();
                            }}
                            onPressOut={() => {
                                Animated.spring(verifyBtnScale, {
                                    toValue: 1,
                                    useNativeDriver: true,
                                }).start();
                            }}
                            onPress={() => handleVerify()}
                            disabled={isVerifying}
                            accessibilityLabel="Verify code"
                            accessibilityRole="button"
                        >
                            <Animated.View style={[
                                styles.verifyBtnInner,
                                { transform: [{ scale: verifyBtnScale }] }
                            ]}>
                                {isVerifying ? (
                                    <ActivityIndicator size="small" color="#F2F0E9" />
                                ) : (
                                    <Text style={styles.verifyBtnText}>Verify & Continue</Text>
                                )}
                            </Animated.View>
                        </Pressable>

                        {/* Resend */}
                        <View style={styles.resendRow}>
                            {isResending ? (
                                <ActivityIndicator size="small" color="#D4A373" />
                            ) : cooldown > 0 && failedAttempts < 3 ? (
                                <Text style={styles.cooldownText}>
                                    Resend code in {formatCooldown(cooldown)}
                                </Text>
                            ) : (
                                <Pressable onPress={handleResendOtp} accessibilityRole="button">
                                    <Text style={styles.resendLink}>
                                        {failedAttempts >= 3 ? 'Having trouble? Request a new code' : 'Resend Code'}
                                    </Text>
                                </Pressable>
                            )}
                        </View>
                    </Animated.View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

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
    content: {
        flex: 1,
        paddingHorizontal: 40,
        paddingTop: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(26, 26, 26, 0.05)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    headerSection: {
        marginBottom: 40,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: 'rgba(212, 163, 115, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    // Step Indicator
    stepIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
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
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 2,
        color: 'rgba(26, 26, 26, 0.25)',
        marginBottom: 16,
    },
    title: {
        fontSize: 42,
        color: '#1A1A1A',
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
        lineHeight: 48,
    },
    titleItalic: {
        fontStyle: 'italic',
        color: '#D4A373',
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(26, 26, 26, 0.5)',
        marginTop: 16,
        fontWeight: '300',
        lineHeight: 24,
    },
    emailHighlight: {
        color: '#1A1A1A',
        fontWeight: '600',
    },
    expiryNote: {
        fontSize: 11,
        color: 'rgba(26, 26, 26, 0.3)',
        marginTop: 8,
        fontStyle: 'italic',
    },
    otpSection: {
        alignItems: 'center',
    },
    otpRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 24,
    },
    otpBox: {
        width: 48,
        height: 56,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: 'rgba(26, 26, 26, 0.1)',
        backgroundColor: '#FFFFFF',
        textAlign: 'center',
        fontSize: 22,
        fontWeight: '700',
        color: '#1A1A1A',
        fontFamily: Platform.OS === 'ios' ? 'JetBrains Mono' : 'monospace',
    },
    otpBoxFilled: {
        borderColor: '#D4A373',
        backgroundColor: 'rgba(212, 163, 115, 0.06)',
    },
    otpBoxError: {
        borderColor: '#E74C3C',
    },
    errorText: {
        color: '#E74C3C',
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 16,
        textAlign: 'center',
    },
    verifyBtn: {
        width: '100%',
        marginBottom: 20,
    },
    verifyBtnInner: {
        backgroundColor: '#1A1A1A',
        height: 52,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    verifyBtnText: {
        color: '#F2F0E9',
        fontSize: 16,
        fontWeight: '700',
    },
    resendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cooldownText: {
        fontSize: 13,
        color: 'rgba(26, 26, 26, 0.4)',
        fontWeight: '600',
    },
    resendLink: {
        fontSize: 13,
        color: '#D4A373',
        fontWeight: '700',
    },
});
