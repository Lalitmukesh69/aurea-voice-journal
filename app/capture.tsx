// Capture Mode — "The Magic Mic"
// PRD Section 4.4: Full-screen recording sheet with waveform visualizer
// Now with real transcription via edge function and entry creation

import { WaveformVisualizer } from '@/components/ui/WaveformVisualizer';
import { COLORS, FONTS, RADII, SHADOWS, SPACING } from '@/constants/AureaTheme';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Check, Keyboard, Pause, Play, Square, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
    FadeOut,
    SlideInDown,
} from 'react-native-reanimated';
import { supabase } from '../lib/supabase';
import { EntryService } from '../services/EntryService';

type CaptureState = 'recording' | 'processing' | 'review' | 'text-input' | 'saved';

export default function CaptureScreen() {
    const router = useRouter();
    const {
        isRecording,
        isPaused,
        duration,
        metering,
        startRecording,
        stopRecording,
        pauseRecording,
        resumeRecording,
        permissionGranted,
    } = useVoiceRecorder();

    const [captureState, setCaptureState] = useState<CaptureState>('recording');
    const [showOriginal, setShowOriginal] = useState(false);
    const [textEntry, setTextEntry] = useState('');
    const [transcript, setTranscript] = useState('');
    const [rewrittenContent, setRewrittenContent] = useState('');
    const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
    const [processingLabel, setProcessingLabel] = useState('Transcribing your voice...');

    useEffect(() => {
        // Auth check — redirect to sign-in if not logged in
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.replace('/sign-in');
                return;
            }
            // Start recording if authenticated
            if (permissionGranted && captureState === 'recording') {
                startRecording();
            }
        };
        checkAuth();
    }, [permissionGranted]);

    const formatDuration = (ms: number) => {
        const seconds = Math.floor(ms / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleStop = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const uri = await stopRecording();
        setCaptureState('processing');

        if (!uri) {
            // No audio — go back
            router.back();
            return;
        }

        // Step 1: Transcribe
        setProcessingLabel('Transcribing your voice...');
        const { transcription, error: transcribeError } = await EntryService.transcribeAudio(uri);

        if (transcribeError || !transcription || transcription.trim() === '') {
            console.error('Transcription failed:', transcribeError);
            router.back();
            return;
        }

        setTranscript(transcription);

        // Step 2: Create entry
        setProcessingLabel('Writing your memory...');
        const { data: entry, error: entryError } = await EntryService.createEntry(transcription);

        if (entryError || !entry) {
            console.error('Entry creation failed:', entryError);
            // Still show transcription as review
            setRewrittenContent(transcription);
            setCaptureState('review');
            return;
        }

        setSavedEntryId(entry.id);
        setRewrittenContent(entry.rewritten_content || transcription);
        setCaptureState('review');
    };

    const handlePause = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (isPaused) {
            resumeRecording();
        } else {
            pauseRecording();
        }
    };

    const handleSwitchToText = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (isRecording) {
            stopRecording();
        }
        setCaptureState('text-input');
    };

    const handleSave = async () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        if (captureState === 'text-input') {
            // Text entry — create it now
            const content = textEntry;
            if (content.trim()) {
                try {
                    const { data: entry } = await EntryService.createEntry(content);
                    if (entry) {
                        setSavedEntryId(entry.id);
                    }
                } catch (err) {
                    console.error('Error saving entry:', err);
                }
            }
        }

        setCaptureState('saved');
        setTimeout(() => {
            if (savedEntryId) {
                router.replace({
                    pathname: '/entry-reader',
                    params: {
                        id: savedEntryId,
                        title: 'New Entry',
                        date: 'TODAY',
                        mood: '📝',
                        preview: rewrittenContent || transcript || textEntry,
                    },
                });
            } else {
                router.back();
            }
        }, 1800);
    };

    const handleClose = async () => {
        if (isRecording) {
            // If recording, stop and process it
            await handleStop();
        } else if (captureState === 'recording') {
            router.back();
        }
        // Otherwise let current state continue (processing, review, etc.)
    };

    return (
        <View style={styles.container}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                <Pressable onPress={handleClose} style={styles.closeButton}>
                    <X size={24} color={COLORS.Ink} />
                </Pressable>
            </View>

            {/* RECORDING STATE */}
            {captureState === 'recording' && (
                <Animated.View
                    entering={FadeIn.duration(400)}
                    exiting={FadeOut}
                    style={styles.centerContent}
                >
                    {/* Pulsing "Listening..." text */}
                    <Animated.Text
                        entering={FadeInDown.duration(600)}
                        style={styles.listeningText}
                    >
                        {isPaused ? 'Paused' : 'Listening...'}
                    </Animated.Text>

                    {/* Duration */}
                    <Text style={styles.durationText}>{formatDuration(duration)}</Text>

                    {/* Waveform Visualizer */}
                    <View style={styles.waveformContainer}>
                        <WaveformVisualizer metering={metering} isRecording={isRecording && !isPaused} />
                    </View>

                    {/* Bottom Controls */}
                    <View style={styles.recordingControls}>
                        <TouchableOpacity
                            style={styles.switchButton}
                            onPress={handleSwitchToText}
                        >
                            <Keyboard size={22} color={COLORS.Ink} opacity={0.6} />
                        </TouchableOpacity>

                        {/* Pause / Resume */}
                        <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
                            {isPaused ? (
                                <Play size={20} color={COLORS.Ink} fill={COLORS.Ink} />
                            ) : (
                                <Pause size={20} color={COLORS.Ink} fill={COLORS.Ink} />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
                            <Square size={20} color={COLORS.Bone} fill={COLORS.Bone} />
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            )}

            {/* PROCESSING STATE */}
            {captureState === 'processing' && (
                <Animated.View
                    entering={FadeIn.duration(400)}
                    exiting={FadeOut}
                    style={styles.centerContent}
                >
                    <View style={styles.processingIcon}>
                        <Text style={styles.processingEmoji}>✨</Text>
                    </View>
                    <Text style={styles.processingTitle}>{processingLabel}</Text>

                    {/* Skeleton loader */}
                    <View style={styles.skeletonContainer}>
                        <Animated.View
                            entering={FadeIn.delay(200)}
                            style={[styles.skeletonLine, { width: '90%' }]}
                        />
                        <Animated.View
                            entering={FadeIn.delay(400)}
                            style={[styles.skeletonLine, { width: '75%' }]}
                        />
                        <Animated.View
                            entering={FadeIn.delay(600)}
                            style={[styles.skeletonLine, { width: '85%' }]}
                        />
                        <Animated.View
                            entering={FadeIn.delay(800)}
                            style={[styles.skeletonLine, { width: '60%' }]}
                        />
                    </View>
                </Animated.View>
            )}

            {/* REVIEW STATE */}
            {captureState === 'review' && (
                <Animated.View
                    entering={FadeIn.duration(400)}
                    exiting={FadeOut}
                    style={styles.reviewContent}
                >
                    {/* Toggle */}
                    <View style={styles.toggleContainer}>
                        <Pressable
                            onPress={() => setShowOriginal(false)}
                            style={[styles.toggleButton, !showOriginal && styles.toggleActive]}
                        >
                            <Text
                                style={[
                                    styles.toggleText,
                                    !showOriginal && styles.toggleTextActive,
                                ]}
                            >
                                ✨ Rewritten
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => setShowOriginal(true)}
                            style={[styles.toggleButton, showOriginal && styles.toggleActive]}
                        >
                            <Text
                                style={[
                                    styles.toggleText,
                                    showOriginal && styles.toggleTextActive,
                                ]}
                            >
                                Original
                            </Text>
                        </Pressable>
                    </View>

                    {/* Text Content */}
                    <Animated.View entering={FadeInUp.duration(400)} style={styles.reviewCard}>
                        <Text style={styles.reviewText}>
                            {showOriginal ? transcript : rewrittenContent}
                        </Text>
                    </Animated.View>

                    {/* Save Button */}
                    <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                        <Text style={styles.saveButtonText}>Seal & Save</Text>
                    </TouchableOpacity>
                </Animated.View>
            )}

            {/* TEXT INPUT STATE */}
            {captureState === 'text-input' && (
                <Animated.View
                    entering={SlideInDown.duration(400)}
                    exiting={FadeOut}
                    style={styles.textInputContent}
                >
                    <Text style={styles.textInputLabel}>Write your thoughts</Text>
                    <TextInput
                        style={styles.textArea}
                        placeholder="Start writing..."
                        placeholderTextColor="rgba(26,26,26,0.2)"
                        multiline
                        autoFocus
                        value={textEntry}
                        onChangeText={setTextEntry}
                        textAlignVertical="top"
                    />

                    <TouchableOpacity
                        style={[styles.saveButton, !textEntry && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={!textEntry}
                    >
                        <Text style={styles.saveButtonText}>Seal & Save</Text>
                    </TouchableOpacity>
                </Animated.View>
            )}

            {/* SAVED STATE */}
            {captureState === 'saved' && (
                <Animated.View
                    entering={FadeIn.duration(400)}
                    style={styles.centerContent}
                >
                    <View style={styles.savedIcon}>
                        <Check size={36} color={COLORS.Bone} strokeWidth={3} />
                    </View>
                    <Text style={styles.savedTitle}>Sealed.</Text>
                    <Text style={styles.savedSubtitle}>
                        Your entry has been saved.
                    </Text>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.Bone,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: 56,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.sm,
    },
    closeButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(26,26,26,0.06)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Recording
    centerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SPACING.lg,
        paddingBottom: 60,
    },
    listeningText: {
        fontFamily: FONTS.Serif,
        fontSize: 28,
        color: COLORS.Ink,
        marginBottom: 8,
    },
    durationText: {
        fontFamily: FONTS.Mono,
        fontSize: 48,
        color: COLORS.Ink,
        opacity: 0.2,
        marginBottom: SPACING.xl,
    },
    waveformContainer: {
        marginBottom: SPACING.xxl,
    },
    recordingControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
    },
    switchButton: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(26,26,26,0.06)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    pauseButton: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(26,26,26,0.06)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopButton: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: COLORS.Ink,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.medium,
    },
    // Processing
    processingIcon: {
        marginBottom: SPACING.lg,
    },
    processingEmoji: {
        fontSize: 48,
    },
    processingTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 22,
        color: COLORS.Ink,
        marginBottom: SPACING.xl,
    },
    skeletonContainer: {
        width: '100%',
        gap: 12,
        paddingHorizontal: SPACING.lg,
    },
    skeletonLine: {
        height: 14,
        backgroundColor: 'rgba(26,26,26,0.06)',
        borderRadius: 7,
    },
    // Review
    reviewContent: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(26,26,26,0.04)',
        borderRadius: RADII.pill,
        padding: 4,
        marginBottom: SPACING.lg,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: RADII.pill,
        alignItems: 'center',
    },
    toggleActive: {
        backgroundColor: COLORS.Surface,
        ...SHADOWS.soft,
    },
    toggleText: {
        fontFamily: FONTS.SansMedium,
        fontSize: 14,
        color: COLORS.Ink,
        opacity: 0.4,
    },
    toggleTextActive: {
        opacity: 1,
        color: COLORS.Indigo,
    },
    reviewCard: {
        flex: 1,
        backgroundColor: COLORS.Surface,
        borderRadius: RADII.lg,
        padding: SPACING.lg,
        ...SHADOWS.soft,
        marginBottom: SPACING.lg,
    },
    reviewText: {
        fontFamily: FONTS.Serif,
        fontSize: 20,
        color: COLORS.Ink,
        lineHeight: 32,
    },
    saveButton: {
        backgroundColor: COLORS.Ink,
        paddingVertical: 18,
        borderRadius: RADII.pill,
        alignItems: 'center',
        marginBottom: 40,
        ...SHADOWS.medium,
    },
    saveButtonDisabled: {
        opacity: 0.4,
    },
    saveButtonText: {
        fontFamily: FONTS.SansSemiBold,
        fontSize: 16,
        color: COLORS.Bone,
    },
    // Text Input
    textInputContent: {
        flex: 1,
        paddingHorizontal: SPACING.lg,
    },
    textInputLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 11,
        color: COLORS.Ink,
        opacity: 0.4,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        marginBottom: SPACING.md,
    },
    textArea: {
        flex: 1,
        fontFamily: FONTS.Serif,
        fontSize: 20,
        color: COLORS.Ink,
        lineHeight: 32,
        marginBottom: SPACING.lg,
    },
    // Saved
    savedIcon: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: COLORS.Indigo,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.lg,
        ...SHADOWS.medium,
    },
    savedTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 32,
        color: COLORS.Ink,
        marginBottom: 8,
    },
    savedSubtitle: {
        fontFamily: FONTS.Sans,
        fontSize: 15,
        color: COLORS.Ink,
        opacity: 0.5,
        textAlign: 'center',
    },
});
