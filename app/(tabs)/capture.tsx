// Capture Tab — Placeholder that redirects to Capture modal
// The center button in the dock triggers the full-screen capture modal.
// This tab screen exists to satisfy the router but immediately redirects.

import { COLORS, FONTS } from '@/constants/AureaTheme';
import { useRouter } from 'expo-router';
import { Mic } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function CaptureTabScreen() {
    const router = useRouter();

    useEffect(() => {
        // Redirect to the full-screen capture modal
        const timer = setTimeout(() => {
            router.push('/capture');
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            <Mic size={32} color={COLORS.Ink} opacity={0.3} />
            <Text style={styles.text}>Opening Capture...</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.Bone,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    text: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: COLORS.Ink,
        opacity: 0.4,
    },
});
