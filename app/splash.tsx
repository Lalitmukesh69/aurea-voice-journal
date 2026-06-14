import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Easing,
    Platform,
    StatusBar,
    StyleSheet,
    View,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';

/**
 * Aurea.ai - Splash Screen
 * Minimal & elegant: breathing logo + text reveal + progress bar.
 * 
 * After the animation completes AND auth state is resolved,
 * navigates out. The NavigationGuard in _layout.tsx then takes
 * over to route the user to the correct destination.
 */

export default function SplashScreen() {
    const router = useRouter();
    const { loading, session, profile } = useAuth();

    // Use refs so animation callbacks always read the latest values
    const loadingRef = useRef(loading);
    const sessionRef = useRef(session);
    const profileRef = useRef(profile);
    const isAnimDone = useRef(false);
    const hasNavigated = useRef(false);

    // Keep refs in sync with state
    useEffect(() => {
        loadingRef.current = loading;
        sessionRef.current = session;
        profileRef.current = profile;
    }, [loading, session, profile]);

    const breatheAnim = useRef(new Animated.Value(0.9)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const textRiseAnim = useRef(new Animated.Value(20)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const fadeOutAnim = useRef(new Animated.Value(1)).current;

    // Navigate once both animation is done and auth is resolved
    const tryNavigate = () => {
        if (!isAnimDone.current || loadingRef.current || hasNavigated.current) return;
        hasNavigated.current = true;

        Animated.timing(fadeOutAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            // Navigate based on current auth state (read from refs)
            if (sessionRef.current?.user) {
                if (profileRef.current?.onboarding_completed) {
                    router.replace('/(tabs)');
                } else {
                    router.replace('/onboarding');
                }
            } else {
                router.replace('/sign-in');
            }
        });
    };

    // Watch for auth loading to finish
    useEffect(() => {
        if (!loading) {
            tryNavigate();
        }
    }, [loading, session, profile]);

    // Run animations once on mount
    useEffect(() => {
        // 1. Breathing logo loop
        Animated.loop(
            Animated.sequence([
                Animated.timing(breatheAnim, {
                    toValue: 1.05,
                    duration: 1200,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(breatheAnim, {
                    toValue: 0.9,
                    duration: 1200,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ]),
        ).start();

        // 2. Text reveal
        Animated.parallel([
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: 800,
                delay: 400,
                useNativeDriver: true,
            }),
            Animated.timing(textRiseAnim, {
                toValue: 0,
                duration: 800,
                delay: 400,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]).start();

        // 3. Progress bar
        Animated.timing(progressAnim, {
            toValue: 1,
            duration: 2800,
            delay: 200,
            easing: Easing.linear,
            useNativeDriver: false,
        }).start(() => {
            // Animation done, try to navigate
            isAnimDone.current = true;
            tryNavigate();
        });
    }, []);

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <Animated.View style={[styles.container, { opacity: fadeOutAnim }]}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.content}>
                {/* Breathing Logo */}
                <Animated.View style={{ transform: [{ scale: breatheAnim }] }}>
                    <View style={styles.logoBase}>
                        <View style={styles.logoInner} />
                    </View>
                </Animated.View>

                {/* App Name */}
                <View style={styles.textMask}>
                    <Animated.Text
                        style={[
                            styles.logoText,
                            {
                                opacity: opacityAnim,
                                transform: [{ translateY: textRiseAnim }],
                            },
                        ]}
                    >
                        AUREA
                    </Animated.Text>
                </View>
            </View>

            {/* Progress Bar */}
            <View style={styles.statusBar}>
                <Animated.Text style={[styles.statusText, { opacity: opacityAnim }]}>
                    INITIALIZING VAULT
                </Animated.Text>
                <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F0E9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        alignItems: 'center',
    },
    logoBase: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 10,
        borderColor: '#1A1A1A',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoInner: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#1A1A1A',
    },
    textMask: {
        marginTop: 32,
        overflow: 'hidden',
        height: 60,
    },
    logoText: {
        fontSize: 42,
        color: '#1A1A1A',
        letterSpacing: 10,
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
        fontStyle: 'italic',
    },
    statusBar: {
        position: 'absolute',
        bottom: 80,
        width: 200,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 10,
        color: '#1A1A1A',
        opacity: 0.3,
        letterSpacing: 2,
        marginBottom: 12,
        fontFamily: Platform.OS === 'ios' ? 'JetBrains Mono' : 'monospace',
    },
    progressTrack: {
        width: '100%',
        height: 1,
        backgroundColor: 'rgba(26, 26, 26, 0.05)',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#D4A373',
    },
});