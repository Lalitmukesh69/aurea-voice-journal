import * as Haptics from 'expo-haptics';
import { AlertCircle, CheckCircle, Info, X, XCircle } from 'lucide-react-native';
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// ─── Types ────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastMessage {
    id: string;
    type: ToastType;
    title: string;
    message?: string;
    duration?: number;
}

interface ToastContextValue {
    showToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
}

// ─── Context ──────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue>({
    showToast: () => { },
});

export const useToast = () => useContext(ToastContext);

// ─── Config ───────────────────────────────────────────────────

const { width } = Dimensions.get('window');

const TOAST_CONFIG: Record<ToastType, {
    icon: typeof CheckCircle;
    bg: string;
    accent: string;
    iconColor: string;
    border: string;
}> = {
    success: {
        icon: CheckCircle,
        bg: 'rgba(16, 185, 129, 0.08)',
        accent: '#10B981',
        iconColor: '#10B981',
        border: 'rgba(16, 185, 129, 0.2)',
    },
    error: {
        icon: XCircle,
        bg: 'rgba(239, 68, 68, 0.08)',
        accent: '#EF4444',
        iconColor: '#EF4444',
        border: 'rgba(239, 68, 68, 0.2)',
    },
    warning: {
        icon: AlertCircle,
        bg: 'rgba(245, 158, 11, 0.08)',
        accent: '#F59E0B',
        iconColor: '#F59E0B',
        border: 'rgba(245, 158, 11, 0.2)',
    },
    info: {
        icon: Info,
        bg: 'rgba(99, 102, 241, 0.08)',
        accent: '#6366F1',
        iconColor: '#6366F1',
        border: 'rgba(99, 102, 241, 0.2)',
    },
};

// ─── Single Toast Component ───────────────────────────────────

const ToastItem = ({
    toast,
    onDismiss,
}: {
    toast: ToastMessage;
    onDismiss: (id: string) => void;
}) => {
    const translateY = useRef(new Animated.Value(-100)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(0.9)).current;
    const config = TOAST_CONFIG[toast.type];
    const Icon = config.icon;
    const dismissTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        // Haptic feedback
        if (toast.type === 'error') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } else if (toast.type === 'success') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        // Slide in
        Animated.parallel([
            Animated.spring(translateY, {
                toValue: 0,
                damping: 18,
                stiffness: 300,
                mass: 0.8,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.spring(scale, {
                toValue: 1,
                damping: 14,
                stiffness: 200,
                useNativeDriver: true,
            }),
        ]).start();

        // Auto-dismiss
        const duration = toast.duration || 3500;
        dismissTimeout.current = setTimeout(() => dismiss(), duration);

        return () => {
            if (dismissTimeout.current) clearTimeout(dismissTimeout.current);
        };
    }, []);

    const dismiss = () => {
        if (dismissTimeout.current) clearTimeout(dismissTimeout.current);
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: -100,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
        ]).start(() => onDismiss(toast.id));
    };

    return (
        <Animated.View
            style={[
                styles.toastContainer,
                {
                    backgroundColor: config.bg,
                    borderColor: config.border,
                    transform: [{ translateY }, { scale }],
                    opacity,
                },
            ]}
        >
            {/* Accent bar */}
            <View style={[styles.accentBar, { backgroundColor: config.accent }]} />

            {/* Icon */}
            <View style={[styles.iconWrapper, { backgroundColor: `${config.accent}15` }]}>
                <Icon size={20} color={config.iconColor} />
            </View>

            {/* Text */}
            <View style={styles.textContainer}>
                <Text style={styles.toastTitle} numberOfLines={1}>
                    {toast.title}
                </Text>
                {toast.message ? (
                    <Text style={styles.toastMessage} numberOfLines={2}>
                        {toast.message}
                    </Text>
                ) : null}
            </View>

            {/* Dismiss */}
            <TouchableOpacity
                style={styles.dismissBtn}
                onPress={dismiss}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <X size={16} color="rgba(26,26,26,0.3)" />
            </TouchableOpacity>
        </Animated.View>
    );
};

// ─── Provider ─────────────────────────────────────────────────

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const showToast = useCallback(
        (type: ToastType, title: string, message?: string, duration?: number) => {
            const id = Date.now().toString() + Math.random().toString(36).substr(2, 5);
            setToasts((prev) => [...prev.slice(-2), { id, type, title, message, duration }]);
        },
        []
    );

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <View style={styles.toastOverlay} pointerEvents="box-none">
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
                ))}
            </View>
        </ToastContext.Provider>
    );
};

// ─── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
    toastOverlay: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        left: 0,
        right: 0,
        zIndex: 99999,
        alignItems: 'center',
        pointerEvents: 'box-none',
    },
    toastContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: width - 32,
        marginBottom: 8,
        paddingVertical: 14,
        paddingHorizontal: 16,
        paddingLeft: 20,
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
        // Glass effect
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
        elevation: 12,
    },
    accentBar: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        borderTopLeftRadius: 16,
        borderBottomLeftRadius: 16,
    },
    iconWrapper: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
        marginRight: 8,
    },
    toastTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1A1A1A',
        letterSpacing: 0.1,
    },
    toastMessage: {
        fontSize: 12,
        color: 'rgba(26,26,26,0.55)',
        marginTop: 2,
        lineHeight: 17,
        fontWeight: '400',
    },
    dismissBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(26,26,26,0.04)',
    },
});
