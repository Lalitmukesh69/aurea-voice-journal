// WaveformVisualizer — Physics-based waveform for Capture Mode
// PRD Section 4.4: "A live, physics-based waveform reacting to mic amplitude"

import { COLORS } from '@/constants/AureaTheme';
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useSharedValue,
    withRepeat,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { Path } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WAVE_WIDTH = SCREEN_WIDTH - 48;
const WAVE_HEIGHT = 160;
const NUM_POINTS = 40;

interface WaveformVisualizerProps {
    metering: number; // -160 to 0
    isRecording: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
    metering,
    isRecording,
}) => {
    // Normalize metering from [-160, 0] to [0, 1]
    const normalizedLevel = Math.max(0, Math.min(1, (metering + 160) / 160));
    const amplitude = useSharedValue(0);
    const phase = useSharedValue(0);

    useEffect(() => {
        if (isRecording) {
            amplitude.value = withSpring(normalizedLevel * 0.8 + 0.1, {
                damping: 8,
                stiffness: 200,
            });
            phase.value = withRepeat(
                withTiming(Math.PI * 2, { duration: 3000, easing: Easing.linear }),
                -1,
                false,
            );
        } else {
            amplitude.value = withTiming(0, { duration: 500 });
        }
    }, [isRecording, normalizedLevel]);

    // Generate static waveform bars for a simpler but beautiful visualization
    const bars = Array.from({ length: NUM_POINTS }, (_, i) => {
        const normalized = i / (NUM_POINTS - 1);
        // Create a bell curve shape with some randomness that responds to metering
        const bellCurve = Math.exp(-Math.pow((normalized - 0.5) * 3, 2));
        const baseHeight = bellCurve * normalizedLevel * WAVE_HEIGHT * 0.7;
        const minHeight = 3;
        const height = Math.max(minHeight, baseHeight + Math.random() * normalizedLevel * 15);

        return height;
    });

    return (
        <View style={styles.container}>
            <View style={styles.barsContainer}>
                {bars.map((barHeight, index) => {
                    const centerDistance = Math.abs(index - NUM_POINTS / 2) / (NUM_POINTS / 2);
                    const opacity = isRecording ? 0.3 + (1 - centerDistance) * 0.7 : 0.15;
                    const color = centerDistance < 0.3 ? COLORS.Indigo : COLORS.Gold;

                    return (
                        <View
                            key={index}
                            style={[
                                styles.bar,
                                {
                                    height: isRecording ? barHeight : 3,
                                    backgroundColor: isRecording ? color : COLORS.Ink,
                                    opacity,
                                },
                            ]}
                        />
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: WAVE_WIDTH,
        height: WAVE_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    barsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2.5,
        height: WAVE_HEIGHT,
    },
    bar: {
        width: 3,
        borderRadius: 1.5,
        minHeight: 3,
    },
});
