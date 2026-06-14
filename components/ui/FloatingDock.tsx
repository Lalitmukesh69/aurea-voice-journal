// FloatingDock — "The Floating Island" v4.0
// Smooth animations, real audio recording, pause/resume, inline transcription pipeline

import { COLORS, FONTS } from '@/constants/AureaTheme';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
    Activity,
    BookOpen,
    LayoutGrid,
    Menu,
    Mic,
    Pause,
    Play,
    Square,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Platform,
    Pressable,
    Animated as RNAnimated,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import { supabase } from '../../lib/supabase';
import { EntryService } from '../../services/EntryService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DOCK_WIDTH = Math.min(SCREEN_WIDTH * 0.92, 400);

// Smooth easing config — replaces all bouncy withSpring
const SMOOTH_TIMING = {
    duration: 380,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

const FAST_TIMING = {
    duration: 200,
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

interface FloatingDockProps {
    state: any;
    descriptors: any;
    navigation: any;
}

const TAB_CONFIG: Record<string, { icon: any; label: string }> = {
    index: { icon: LayoutGrid, label: 'Home' },
    library: { icon: BookOpen, label: 'Library' },
    timeline: { icon: Activity, label: 'TimeLine' },
    menu: { icon: Menu, label: 'Menu' },
};

type DockMode = 'idle' | 'recording' | 'transcribing' | 'writing' | 'done';

// --- Breathing Ring ---
const BreathingRing = () => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.6);

    useEffect(() => {
        scale.value = withRepeat(
            withTiming(1.4, { duration: 3000, easing: Easing.out(Easing.ease) }),
            -1,
            false,
        );
        opacity.value = withRepeat(
            withTiming(0, { duration: 3000, easing: Easing.out(Easing.ease) }),
            -1,
            false,
        );
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <Animated.View
            style={[
                {
                    position: 'absolute',
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    borderWidth: 1,
                    borderColor: COLORS.Gold,
                },
                animStyle,
            ]}
        />
    );
};

// --- Waveform Bar ---
const WaveBar = ({ delay, active }: { delay: number; active: boolean }) => {
    const anim = useRef(new RNAnimated.Value(4)).current;
    const animRef = useRef<RNAnimated.CompositeAnimation | null>(null);

    useEffect(() => {
        if (active) {
            const maxHeight = Math.random() * 28 + 12;
            const duration = Math.random() * 400 + 400;

            animRef.current = RNAnimated.loop(
                RNAnimated.sequence([
                    RNAnimated.timing(anim, {
                        toValue: maxHeight,
                        duration,
                        delay,
                        useNativeDriver: false,
                    }),
                    RNAnimated.timing(anim, {
                        toValue: 4,
                        duration,
                        useNativeDriver: false,
                    }),
                ]),
            );
            animRef.current.start();
        } else {
            if (animRef.current) {
                animRef.current.stop();
            }
            RNAnimated.timing(anim, {
                toValue: 4,
                duration: 200,
                useNativeDriver: false,
            }).start();
        }
    }, [active]);

    return (
        <RNAnimated.View
            style={{
                width: 4,
                height: anim,
                backgroundColor: COLORS.Gold,
                borderRadius: 99,
            }}
        />
    );
};

// --- Format duration ---
const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// --- Recording Interface ---
const RecordingInterface = ({
    onStop,
    onPause,
    onResume,
    isPaused,
    duration,
    waveActive,
}: {
    onStop: () => void;
    onPause: () => void;
    onResume: () => void;
    isPaused: boolean;
    duration: number;
    waveActive: boolean;
}) => (
    <View style={styles.recordingUi}>
        <View style={styles.waveformRow}>
            {[...Array(12)].map((_, i) => (
                <WaveBar key={i} delay={i * 100} active={waveActive} />
            ))}
        </View>

        <Text style={styles.recordingTitle}>
            {isPaused ? 'Paused' : 'Listening...'}
        </Text>
        <Text style={styles.recordingTimer}>{formatDuration(duration)}</Text>
        <Text style={styles.recordingSubtitle}>SPEAK YOUR MIND</Text>

        <View style={styles.recordingControls}>
            {/* Pause / Resume */}
            <Pressable
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    isPaused ? onResume() : onPause();
                }}
                style={({ pressed }) => [
                    styles.pauseBtn,
                    pressed && { transform: [{ scale: 0.9 }] },
                ]}
            >
                {isPaused ? (
                    <Play size={18} color={COLORS.Bone} fill={COLORS.Bone} />
                ) : (
                    <Pause size={18} color={COLORS.Bone} fill={COLORS.Bone} />
                )}
            </Pressable>

            {/* Stop */}
            <Pressable
                onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    onStop();
                }}
                style={({ pressed }) => [
                    styles.stopBtn,
                    pressed && { transform: [{ scale: 0.9 }] },
                ]}
            >
                <Square size={24} color={COLORS.Ink} fill={COLORS.Ink} />
            </Pressable>
        </View>
    </View>
);

// --- Processing Interface ---
const ProcessingInterface = ({ mode }: { mode: 'transcribing' | 'writing' | 'done' }) => {
    const labels: Record<string, { emoji: string; title: string; sub: string }> = {
        transcribing: { emoji: '🎧', title: 'Transcribing...', sub: 'CONVERTING YOUR VOICE' },
        writing: { emoji: '✨', title: 'Writing your memory...', sub: 'CRAFTING YOUR ENTRY' },
        done: { emoji: '✓', title: 'Memory saved', sub: 'OPENING YOUR ENTRY' },
    };
    const label = labels[mode];

    return (
        <View style={styles.processingUi}>
            <Text style={styles.processingEmoji}>{label.emoji}</Text>
            <Text style={styles.processingTitle}>{label.title}</Text>
            <Text style={styles.processingSubtitle}>{label.sub}</Text>
        </View>
    );
};

// --- Main Dock ---
export const FloatingDock: React.FC<FloatingDockProps> = ({
    state,
    descriptors,
    navigation,
}) => {
    const router = useRouter();
    const [dockMode, setDockMode] = useState<DockMode>('idle');
    const {
        isRecording,
        isPaused,
        duration,
        metering,
        permissionGranted,
        startRecording,
        stopRecording,
        pauseRecording,
        resumeRecording,
    } = useVoiceRecorder();

    // Animated values for recording expand
    const dockHeight = useSharedValue(80);
    const dockRadius = useSharedValue(24);
    const navOpacity = useSharedValue(1);
    const heroOpacity = useSharedValue(1);
    const recordingOpacity = useSharedValue(0);

    const handleTabPress = (routeName: string, index: number) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const event = navigation.emit({
            type: 'tabPress',
            target: state.routes[index].key,
            canPreventDefault: true,
        });

        if (!event.defaultPrevented) {
            navigation.navigate(routeName);
        }
    };

    // TAP mic → expand dock into recording mode
    const handleMicPress = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

        // Auth check — redirect to sign-in if not logged in
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push('/sign-in');
            return;
        }

        setDockMode('recording');

        // Smooth expand — no bounce/jiggle
        dockHeight.value = withTiming(280, SMOOTH_TIMING);
        dockRadius.value = withTiming(32, SMOOTH_TIMING);
        navOpacity.value = withTiming(0, FAST_TIMING);
        heroOpacity.value = withTiming(0, FAST_TIMING);
        recordingOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });

        await startRecording();
    };

    // LONG-PRESS mic → navigate to full-screen capture modal
    const handleMicLongPress = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        router.push('/capture');
    };

    const handleStopRecording = async () => {
        const uri = await stopRecording();

        if (!uri) {
            // No audio captured — just collapse
            collapseDock();
            return;
        }

        // --- Pipeline: Transcribe → Create Entry → Navigate ---

        // Step 1: Transcribing
        setDockMode('transcribing');
        dockHeight.value = withTiming(160, SMOOTH_TIMING);

        const { transcription, error: transcribeError } = await EntryService.transcribeAudio(uri);

        if (transcribeError || !transcription || transcription.trim() === '') {
            console.error('Transcription failed:', transcribeError);
            collapseDock();
            return;
        }

        // Step 2: Writing your memory
        setDockMode('writing');

        const { data: entry, error: entryError } = await EntryService.createEntry(transcription);

        if (entryError || !entry) {
            console.error('Entry creation failed:', entryError);
            collapseDock();
            return;
        }

        // Step 3: Done — show briefly then navigate
        setDockMode('done');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        setTimeout(() => {
            collapseDock();
            // Navigate to the new entry
            router.push({
                pathname: '/entry-reader',
                params: {
                    id: entry.id,
                    title: entry.title || 'New Entry',
                    date: 'TODAY',
                    mood: entry.mood_emoji || '📝',
                    preview: entry.rewritten_content || entry.raw_content,
                },
            });
        }, 1200);
    };

    const collapseDock = () => {
        setDockMode('idle');
        dockHeight.value = withTiming(80, SMOOTH_TIMING);
        dockRadius.value = withTiming(24, SMOOTH_TIMING);
        navOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });
        heroOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });
        recordingOpacity.value = withTiming(0, FAST_TIMING);
    };

    const pillAnimStyle = useAnimatedStyle(() => ({
        height: dockHeight.value,
        borderRadius: dockRadius.value,
    }));

    const navAnimStyle = useAnimatedStyle(() => ({
        opacity: navOpacity.value,
    }));

    const heroAnimStyle = useAnimatedStyle(() => ({
        opacity: heroOpacity.value,
    }));

    const recordAnimStyle = useAnimatedStyle(() => ({
        opacity: recordingOpacity.value,
    }));

    // Split tabs into left and right groups
    const leftTabs: { route: any; index: number }[] = [];
    const rightTabs: { route: any; index: number }[] = [];
    let passedCapture = false;

    state.routes.forEach((route: any, index: number) => {
        if (route.name === 'capture') {
            passedCapture = true;
            return;
        }
        if (!TAB_CONFIG[route.name]) return;
        if (!passedCapture) {
            leftTabs.push({ route, index });
        } else {
            rightTabs.push({ route, index });
        }
    });

    const isExpanded = dockMode !== 'idle';
    const isProcessing = dockMode === 'transcribing' || dockMode === 'writing' || dockMode === 'done';

    return (
        <View style={styles.dockWrapper}>
            {/* Outer container — sized to DOCK_WIDTH so hero positions correctly */}
            <View style={styles.dockSizer}>
                {/* Glass Pill */}
                <Animated.View
                    style={[
                        styles.glassPill,
                        pillAnimStyle,
                        isExpanded && styles.glassPillRecording,
                    ]}
                >
                    {!isExpanded && (
                        <BlurView
                            intensity={Platform.OS === 'ios' ? 80 : 50}
                            tint="systemChromeMaterialLight"
                            style={StyleSheet.absoluteFill}
                        />
                    )}

                    {/* Navigation Items */}
                    <Animated.View style={[styles.navContainer, navAnimStyle]}>
                        {/* Left Group */}
                        <View style={styles.navGroup}>
                            {leftTabs.map(({ route, index }) => {
                                const config = TAB_CONFIG[route.name];
                                const isFocused = state.index === index;
                                const Icon = config.icon;

                                return (
                                    <Pressable
                                        key={route.name}
                                        onPress={() => handleTabPress(route.name, index)}
                                        style={[
                                            styles.navItem,
                                            isFocused && styles.navItemActive,
                                        ]}
                                    >
                                        <Icon
                                            size={22}
                                            color={COLORS.Ink}
                                            strokeWidth={isFocused ? 2.5 : 2}
                                        />
                                        <Text style={styles.navLabel}>{config.label}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        {/* Center spacer for hero button */}
                        <View style={styles.centerSpacer} />

                        {/* Right Group */}
                        <View style={styles.navGroup}>
                            {rightTabs.map(({ route, index }) => {
                                const config = TAB_CONFIG[route.name];
                                const isFocused = state.index === index;
                                const Icon = config.icon;

                                return (
                                    <Pressable
                                        key={route.name}
                                        onPress={() => handleTabPress(route.name, index)}
                                        style={[
                                            styles.navItem,
                                            isFocused && styles.navItemActive,
                                        ]}
                                    >
                                        <Icon
                                            size={22}
                                            color={COLORS.Ink}
                                            strokeWidth={isFocused ? 2.5 : 2}
                                        />
                                        <Text style={styles.navLabel}>{config.label}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </Animated.View>

                    {/* Recording Interface Overlay */}
                    {dockMode === 'recording' && (
                        <Animated.View style={[StyleSheet.absoluteFill, recordAnimStyle]}>
                            <RecordingInterface
                                onStop={handleStopRecording}
                                onPause={pauseRecording}
                                onResume={resumeRecording}
                                isPaused={isPaused}
                                duration={duration}
                                waveActive={isRecording && !isPaused}
                            />
                        </Animated.View>
                    )}

                    {/* Processing States Overlay */}
                    {isProcessing && (
                        <View style={StyleSheet.absoluteFill}>
                            <ProcessingInterface mode={dockMode as 'transcribing' | 'writing' | 'done'} />
                        </View>
                    )}
                </Animated.View>

                {/* Hero Mic Button — Positioned relative to dockSizer */}
                {!isExpanded && (
                    <Animated.View style={[styles.heroWrapper, heroAnimStyle]}>
                        <Pressable
                            onPress={handleMicPress}
                            onLongPress={handleMicLongPress}
                            delayLongPress={400}
                            style={({ pressed }) => [
                                styles.heroTouchable,
                                pressed && { transform: [{ scale: 0.95 }] },
                            ]}
                        >
                            <View style={styles.heroBtn}>
                                <Mic size={26} color={COLORS.Bone} strokeWidth={2} />
                                <BreathingRing />
                            </View>
                        </Pressable>
                        <Text style={styles.heroLabel}>CAPTURE</Text>
                    </Animated.View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    // Full-width wrapper — anchored to bottom
    dockWrapper: {
        position: 'absolute',
        bottom: Platform.OS === 'android' ? 40 : 50,
        left: 0,
        right: 0,
        alignItems: 'center',
        pointerEvents: 'box-none',
    },
    // Fixed-width sizer — hero positions relative to this
    dockSizer: {
        width: DOCK_WIDTH,
        alignItems: 'center',
    },
    // Glass Pill
    glassPill: {
        width: '100%',
        height: 80,
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor:
            Platform.OS === 'android' ? 'rgba(255,255,255,0.92)' : 'transparent',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 12,
    },
    glassPillRecording: {
        backgroundColor: '#1A1A1A',
        borderColor: '#333',
        shadowOpacity: 0.3,
        shadowRadius: 50,
        overflow: 'hidden',
    },
    // Navigation layout
    navContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
    },
    navGroup: {
        flexDirection: 'row',
        gap: 4,
    },
    centerSpacer: {
        width: 72, // matches hero wrapper width
    },
    navItem: {
        width: 64,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.5,
    },
    navItemActive: {
        opacity: 1,
        transform: [{ translateY: -2 }],
    },
    navLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        fontWeight: '500',
        color: COLORS.Ink,
        marginTop: 4,
        letterSpacing: -0.2,
    },
    // Hero button — centered above the pill
    heroWrapper: {
        position: 'absolute',
        top: -20, // floats above the pill
        alignSelf: 'center',
        left: (DOCK_WIDTH - 72) / 2,
        width: 72,
        alignItems: 'center',
        zIndex: 20,
    },
    heroTouchable: {
        alignItems: 'center',
    },
    heroBtn: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.Ink,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 6,
        borderColor: COLORS.Bone,
        shadowColor: 'rgba(26,26,26,1)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 16,
    },
    heroLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        fontWeight: '700',
        color: COLORS.Ink,
        opacity: 0.6,
        letterSpacing: 0.5,
        marginTop: 4,
    },
    // Recording UI
    recordingUi: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    waveformRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 48,
        marginBottom: 8,
    },
    recordingTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 22,
        color: COLORS.Bone,
        marginBottom: 2,
        textAlign: 'center',
    },
    recordingTimer: {
        fontFamily: FONTS.Mono,
        fontSize: 14,
        color: 'rgba(242,240,233,0.4)',
        marginBottom: 4,
    },
    recordingSubtitle: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(242,240,233,0.4)',
        letterSpacing: 3,
        textAlign: 'center',
        marginBottom: 12,
    },
    recordingControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 24,
    },
    pauseBtn: {
        width: 44,
        height: 44,
        backgroundColor: 'rgba(242,240,233,0.15)',
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopBtn: {
        width: 56,
        height: 56,
        backgroundColor: COLORS.Bone,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    // Processing UI
    processingUi: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    processingEmoji: {
        fontSize: 32,
        marginBottom: 8,
    },
    processingTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 20,
        color: COLORS.Bone,
        marginBottom: 4,
        textAlign: 'center',
    },
    processingSubtitle: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(242,240,233,0.4)',
        letterSpacing: 3,
        textAlign: 'center',
    },
});
