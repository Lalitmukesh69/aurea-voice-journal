// Aurea 2.0 Design System — Mobile Tokens
// PRD: Section 2 "Design System Tokens (Mobile)"

export const COLORS = {
    // Backgrounds
    Bone: '#F2F0E9',        // Paper background
    Surface: '#FFFFFF',     // Card surface

    // Text
    Ink: '#1A1A1A',         // Primary (Charcoal)

    // Accents
    Gold: '#D4A373',        // Legacy features (Accent / Gold-Amber)
    Indigo: '#6366F1',      // AI / Magic interactions (Functional)
    Human: '#E07A5F',       // Human warmth / errors

    // Dark Mode
    DarkBg: '#121212',      // Deep charcoal
    DarkSurface: '#1E1E1E', // Dark cards
    DarkText: '#F5F5F0',    // Off-white text

    // Utility
    Border: 'rgba(0,0,0,0.05)',
    Overlay: 'rgba(0,0,0,0.4)',

    // Mood colors
    Joy: '#F9C74F',
    Anxiety: '#F94144',
    Calm: '#90BE6D',
    Sadness: '#577590',
    Work: '#43AA8B',
    Love: '#F8961E',
};

export const FONTS = {
    // Headlines — Instrument Serif
    Serif: 'InstrumentSerif_400Regular',
    SerifItalic: 'InstrumentSerif_400Regular_Italic',

    // Body / UI — Inter
    Sans: 'Inter_400Regular',
    SansMedium: 'Inter_500Medium',
    SansSemiBold: 'Inter_600SemiBold',
    SansBold: 'Inter_700Bold',

    // Monospace — JetBrains Mono
    Mono: 'JetBrainsMono_400Regular',
    MonoMedium: 'JetBrainsMono_500Medium',
};

export const SHADOWS = {
    soft: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 4,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    dock: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 12,
    },
};

// Spring configuration for all animations
// PRD: "Spring(damping: 0.7, stiffness: 300)"
export const SPRING = {
    damping: 14,       // react-native-reanimated uses damping differently
    stiffness: 300,
    mass: 1,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
};

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const RADII = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 100,
};
