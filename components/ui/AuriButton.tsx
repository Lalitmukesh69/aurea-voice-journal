// Auri Button — AI Companion Floating Bubble
// PRD Section 4.3: "Auri Widget" bubble on Home Dashboard

import { COLORS, FONTS, SHADOWS } from '@/constants/AureaTheme';
import * as Haptics from 'expo-haptics';
import { Sparkles } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Dimensions,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export const AuriButton: React.FC = () => {
    const [chatOpen, setChatOpen] = useState(false);
    const [message, setMessage] = useState('');

    const handleOpen = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setChatOpen(true);
    };

    return (
        <>
            {/* Floating Bubble */}
            <Pressable onPress={handleOpen} style={styles.bubble}>
                <Sparkles size={20} color={COLORS.Bone} />
            </Pressable>

            {/* Chat Sheet Modal */}
            <Modal visible={chatOpen} transparent animationType="none" onRequestClose={() => setChatOpen(false)}>
                <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={styles.overlay}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={() => setChatOpen(false)} />
                    <Animated.View entering={SlideInDown.springify().damping(14)} exiting={SlideOutDown} style={styles.chatSheet}>
                        <View style={styles.chatHandle} />
                        <Text style={styles.chatTitle}>Ask Auri</Text>
                        <Text style={styles.chatSubtitle}>Your AI companion for reflection</Text>

                        <View style={styles.chatMessages}>
                            <View style={styles.auriBubble}>
                                <Text style={styles.auriText}>
                                    ✨ Hello! I'm Auri, your reflection companion. How are you feeling today?
                                </Text>
                            </View>
                        </View>

                        <View style={styles.inputRow}>
                            <TextInput
                                style={styles.chatInput}
                                placeholder="Type a message..."
                                placeholderTextColor="rgba(26,26,26,0.3)"
                                value={message}
                                onChangeText={setMessage}
                            />
                            <TouchableOpacity style={styles.sendButton}>
                                <Text style={styles.sendText}>↑</Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </Animated.View>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    bubble: {
        position: 'absolute',
        bottom: 100,
        right: 20,
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: COLORS.Indigo,
        alignItems: 'center',
        justifyContent: 'center',
        ...SHADOWS.medium,
        zIndex: 50,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'flex-end',
    },
    chatSheet: {
        backgroundColor: COLORS.Surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
        minHeight: 400,
    },
    chatHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(0,0,0,0.1)',
        alignSelf: 'center',
        marginBottom: 20,
    },
    chatTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 24,
        color: COLORS.Ink,
        marginBottom: 4,
    },
    chatSubtitle: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: COLORS.Ink,
        opacity: 0.5,
        marginBottom: 24,
    },
    chatMessages: {
        flex: 1,
        minHeight: 200,
        marginBottom: 16,
    },
    auriBubble: {
        backgroundColor: `${COLORS.Indigo}15`,
        padding: 16,
        borderRadius: 16,
        borderTopLeftRadius: 4,
        maxWidth: '85%',
    },
    auriText: {
        fontFamily: FONTS.Sans,
        fontSize: 15,
        color: COLORS.Ink,
        lineHeight: 22,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    chatInput: {
        flex: 1,
        backgroundColor: COLORS.Bone,
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontFamily: FONTS.Sans,
        fontSize: 15,
        color: COLORS.Ink,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.Indigo,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '700',
    },
});
