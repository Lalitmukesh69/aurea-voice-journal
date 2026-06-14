
import { NoiseBackground } from '@/components/ui/NoiseBackground';
import { COLORS, FONTS } from '@/constants/AureaTheme';
import { VaultService } from '@/services/VaultService';
import { BlurView } from 'expo-blur';
import { Lock } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { AppState, AppStateStatus, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export const VaultLock = () => {
    const [isLocked, setIsLocked] = useState(false);
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);

    useEffect(() => {
        // Check initial state
        checkVaultStatus();

        // Listen to AppState
        const subscription = AppState.addEventListener('change', handleAppStateChange);
        return () => {
            subscription.remove();
        };
    }, []);

    const checkVaultStatus = async () => {
        const initialized = await VaultService.isVaultInitialized();
        // If vault is initialized but key is missing, lock it
        if (initialized && !VaultService.isUnlocked()) {
            setIsLocked(true);
        }
    };

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
        if (nextAppState === 'background') {
            // Lock vault on background
            VaultService.lockVault();
            setIsLocked(true);
        }
        // On interactions, if 'active', we check if we need to unlock
    };

    const handleUnlock = async () => {
        if (pin.length !== 6) return;

        const success = await VaultService.unlockVault(pin);
        if (success) {
            setIsLocked(false);
            setPin('');
            setError(false);
        } else {
            setError(true);
            setPin('');
        }
    };

    if (!isLocked) return null;

    return (
        <Modal visible={isLocked} animationType="fade" transparent>
            <BlurView intensity={20} style={StyleSheet.absoluteFill}>
                <NoiseBackground style={styles.container}>
                    <View style={styles.content}>
                        <View style={styles.iconCircle}>
                            <Lock size={32} color={COLORS.Bone} />
                        </View>
                        <Text style={styles.title}>Welcome Back.</Text>

                        <TextInput
                            style={[styles.pinInput, error && styles.pinError]}
                            value={pin}
                            onChangeText={(t) => { setPin(t); setError(false); }}
                            placeholder="000000"
                            keyboardType="number-pad"
                            maxLength={6}
                            secureTextEntry
                            autoFocus
                            placeholderTextColor="rgba(0,0,0,0.2)"
                        />

                        {error && <Text style={styles.errorText}>Incorrect PIN</Text>}

                        <TouchableOpacity
                            style={[styles.button, pin.length !== 6 && styles.buttonDisabled]}
                            onPress={handleUnlock}
                            disabled={pin.length !== 6}
                        >
                            <Text style={styles.buttonText}>Unlock Vault</Text>
                        </TouchableOpacity>
                    </View>
                </NoiseBackground>
            </BlurView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(242, 240, 233, 0.95)', // Bone with opacity
    },
    content: {
        alignItems: 'center',
        width: '100%',
        padding: 24,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.Ink,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    title: {
        fontFamily: FONTS.Serif,
        fontSize: 32,
        color: COLORS.Ink,
        marginBottom: 32,
    },
    pinInput: {
        fontFamily: FONTS.Mono,
        fontSize: 32,
        letterSpacing: 8,
        color: COLORS.Ink,
        borderBottomWidth: 2,
        borderBottomColor: COLORS.Ink,
        paddingVertical: 12,
        width: 200,
        textAlign: 'center',
        marginBottom: 24,
    },
    pinError: {
        borderBottomColor: COLORS.Human,
        color: COLORS.Human,
    },
    errorText: {
        color: COLORS.Human,
        fontFamily: FONTS.SansMedium,
        marginBottom: 16,
    },
    button: {
        backgroundColor: COLORS.Ink,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 100,
        minWidth: 200,
        alignItems: 'center',
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: COLORS.Bone,
        fontFamily: FONTS.SansMedium,
        fontSize: 16,
    },
});
