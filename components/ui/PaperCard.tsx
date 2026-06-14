
import { COLORS, SHADOWS } from '@/constants/AureaTheme';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
// Reusing NoiseBackground or similar texture if needed, but for now simple style
// The PRD requests "cream-paper.png" texture. 
// Since generation failed, I'll use a subtle coloring and shadow to mimic it for now.

interface PaperCardProps {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    variant?: 'elevated' | 'flat';
}

export const PaperCard: React.FC<PaperCardProps> = ({ children, style, variant = 'elevated' }) => {
    return (
        <View style={[
            styles.card,
            variant === 'elevated' && styles.elevated,
            style
        ]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.Surface, // White as per PRD "Card White" or Bone for background
        // PRD says: "Use cream-paper.png texture on entry cards."
        // PRD Card White: #FFFFFF
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    elevated: {
        ...SHADOWS.soft,
    },
});
