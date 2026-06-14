import { COLORS, FONTS } from '@/constants/AureaTheme';
import { useFocusEffect, useRouter } from 'expo-router';
import {
    ArrowUpCircle,
    Bell,
    ChevronRight,
    CreditCard,
    Download,
    Edit2,
    EyeOff,
    Fingerprint,
    Lock,
    LogOut,
    Moon,
    Shield,
    Smartphone,
    Zap
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../../components/Toast';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import type { Tables } from '../../lib/types';

/**
 * Aurea.ai - React Native Settings Screen
 * Implementation: Native Mobile (Expo/CLI)
 * Features: Settings List, Profile Edit, Security Options
 */

const SettingItem = ({ icon: Icon, label, value, isLast }: any) => (
    <TouchableOpacity style={[styles.item, isLast && styles.itemLast]}>
        <View style={styles.itemLeft}>
            <Icon size={20} color="rgba(26,26,26,0.6)" />
            <Text style={styles.itemLabel}>{label}</Text>
        </View>
        <View style={styles.itemRight}>
            {value && <Text style={styles.itemValue}>{value}</Text>}
            <ChevronRight size={16} color="rgba(26,26,26,0.2)" />
        </View>
    </TouchableOpacity>
);

const ToggleItem = ({ icon: Icon, label, value, onValueChange, isLast }: any) => (
    <View style={[styles.item, isLast && styles.itemLast]}>
        <View style={styles.itemLeft}>
            <Icon size={20} color="rgba(26,26,26,0.6)" />
            <Text style={styles.itemLabel}>{label}</Text>
        </View>
        <Switch
            value={value}
            onValueChange={onValueChange}
            trackColor={{ false: "#E5E5E5", true: "#1A1A1A" }}
            thumbColor="#FFFFFF"
        />
    </View>
);

const AureaMobileSettingsNative = () => {
    const router = useRouter();
    const { signOut } = useAuth();
    const { showToast } = useToast();
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [haptics, setHaptics] = useState(true);
    const [biometric, setBiometric] = useState(false);
    const [blockScreenshots, setBlockScreenshots] = useState(true);
    const [profile, setProfile] = useState<Tables<'profiles'> | null>(null);
    const [entryCount, setEntryCount] = useState(0);

    // Fetch profile data
    useFocusEffect(
        useCallback(() => {
            const loadProfile = async () => {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;
                const { data } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('user_id', user.id)
                    .single();
                if (data) setProfile(data);

                // Get entry count for book progress
                const { count } = await supabase
                    .from('entries')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', user.id);
                if (count !== null) setEntryCount(count);
            };
            loadProfile();
        }, [])
    );

    const handleSignOut = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await signOut();
                        if (error) {
                            showToast('error', 'Sign Out Failed', error.message);
                            return;
                        }
                        showToast('success', 'Signed Out', 'You have been signed out successfully.');
                        // Navigation is handled reactively by NavigationGuard
                        // when the session becomes null via onAuthStateChange.
                    },
                },
            ]
        );
    };

    const memberSince = profile?.created_at
        ? new Date(profile.created_at).getFullYear().toString()
        : '2024';
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Settings</Text>
                    <View style={styles.versionBadge}>
                        <Text style={styles.versionText}>v2.0.4</Text>
                    </View>
                </View>

                {/* Profile */}
                <TouchableOpacity style={styles.profileContainer} activeOpacity={0.8} onPress={() => router.push('/profile')}>
                    <View style={styles.profileRow}>
                        <Image
                            source={{ uri: 'https://api.dicebear.com/7.x/notionists/png?seed=Alex' }}
                            style={styles.avatar}
                        />
                        <View>
                            <Text style={styles.profileName}>{profile?.full_name || 'Your Name'}</Text>
                            <Text style={styles.profileMeta}>MEMBER SINCE {memberSince}</Text>
                        </View>
                    </View>
                    <View style={styles.editBtn}>
                        <Edit2 size={20} color="#1A1A1A" />
                    </View>
                </TouchableOpacity>

                {/* Plan Card */}
                <TouchableOpacity style={styles.planCard} activeOpacity={0.95} onPress={() => router.push('/legacy-book')}>
                    <View style={styles.planHeader}>
                        <View>
                            <Text style={styles.planLabel}>CURRENT PLAN</Text>
                            <Text style={styles.planTitle}>Legacy Member</Text>
                        </View>
                        <View style={styles.proBadge}>
                            <Text style={styles.proText}>PRO</Text>
                        </View>
                    </View>

                    {/* Progress */}
                    <View style={styles.progressContainer}>
                        <View style={styles.progressRow}>
                            <Text style={styles.progressLabel}>Book Progress</Text>
                            <Text style={styles.progressValue}>{entryCount}/365</Text>
                        </View>
                        <View style={styles.track}>
                            <View style={[styles.fill, { width: `${Math.min(100, Math.round(entryCount / 365 * 100))}%` }]} />
                        </View>
                    </View>

                    <Text style={styles.planFooter}>{Math.max(0, 365 - entryCount)} entries remaining to unlock print.</Text>

                    <TouchableOpacity style={styles.upgradeBtn} onPress={() => router.push('/upgrade')}>
                        <ArrowUpCircle size={14} color="#FFFFFF" style={{ marginRight: 8 }} />
                        <Text style={styles.upgradeText}>UPGRADE TIER</Text>
                    </TouchableOpacity>
                </TouchableOpacity>

                {/* Section: Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>PREFERENCES</Text>

                    <View style={styles.settingsGroup}>
                        <SettingItem
                            icon={Zap}
                            label="AI Personality"
                            value={profile?.auri_persona ? profile.auri_persona.charAt(0).toUpperCase() + profile.auri_persona.slice(1) : 'Therapist'}
                        />
                        <ToggleItem
                            icon={Bell}
                            label="Daily Reminders"
                            value={profile?.email_reminders_enabled ?? true}
                            onValueChange={async (val: boolean) => {
                                const { data: { user } } = await supabase.auth.getUser();
                                if (!user) return;
                                await supabase
                                    .from('profiles')
                                    .update({ email_reminders_enabled: val })
                                    .eq('user_id', user.id);
                                setProfile(prev => prev ? { ...prev, email_reminders_enabled: val } : prev);
                            }}
                        />
                        <ToggleItem
                            icon={Moon}
                            label="Dark Mode"
                            value={isDarkMode}
                            onValueChange={setIsDarkMode}
                        />
                        <ToggleItem
                            icon={Smartphone}
                            label="Haptics"
                            value={haptics}
                            onValueChange={setHaptics}
                            isLast
                        />
                    </View>
                </View>

                {/* Section: Security (The Vault) */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>SECURITY (THE VAULT)</Text>

                    <View style={styles.settingsGroup}>
                        <SettingItem
                            icon={Lock}
                            label="Change PIN"
                        />
                        <ToggleItem
                            icon={Fingerprint}
                            label="Biometric Unlock"
                            value={biometric}
                            onValueChange={setBiometric}
                        />
                        <ToggleItem
                            icon={EyeOff}
                            label="Block Screenshots"
                            value={blockScreenshots}
                            onValueChange={setBlockScreenshots}
                            isLast
                        />
                    </View>
                </View>

                {/* Section: Data & Privacy */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>DATA & PRIVACY</Text>

                    <View style={styles.settingsGroup}>
                        <SettingItem icon={Download} label="Export Data" value="JSON" />
                        <SettingItem icon={Shield} label="Privacy Center" />
                        <TouchableOpacity onPress={() => router.push('/upgrade')}>
                            <SettingItem icon={CreditCard} label="Manage Subscription" isLast />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Sign Out */}
                <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
                    <LogOut size={20} color="#1A1A1A" />
                    <Text style={styles.signOutText}>Sign Out</Text>
                </TouchableOpacity>

                <View style={{ height: 100 }} />

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F0E9',
    },
    scrollContent: {
        padding: 24,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 10,
    },
    title: {
        fontFamily: FONTS.Serif,
        fontSize: 36,
        color: COLORS.Ink,
    },
    versionBadge: {
        backgroundColor: 'rgba(255,255,255,0.5)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
    },
    versionText: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(26,26,26,0.4)',
        letterSpacing: 1,
    },

    // Profile
    profileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 40,
    },
    profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#ddd',
        marginRight: 16,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    profileName: {
        fontFamily: FONTS.Serif,
        fontSize: 24,
        color: COLORS.Ink,
        marginBottom: 4,
    },
    profileMeta: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(26,26,26,0.5)',
        letterSpacing: 1.5,
    },
    editBtn: {
        padding: 10,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.1)',
    },

    // Plan Card
    planCard: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 24,
        marginBottom: 40,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    planLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: COLORS.Gold,
        letterSpacing: 1.5,
        marginBottom: 4,
    },
    planTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 24,
        color: '#F2F0E9',
    },
    proBadge: {
        backgroundColor: 'rgba(212, 163, 115, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    proText: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: COLORS.Gold,
        fontWeight: 'bold',
    },
    progressContainer: {
        marginBottom: 12,
    },
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    progressLabel: {
        fontFamily: FONTS.Sans,
        color: 'rgba(242, 240, 233, 0.8)',
        fontSize: 12,
    },
    progressValue: {
        fontFamily: FONTS.Mono,
        fontSize: 12,
        color: '#F2F0E9',
    },
    track: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 3,
    },
    fill: {
        height: '100%',
        backgroundColor: '#D4A373',
        borderRadius: 3,
    },
    planFooter: {
        fontFamily: FONTS.Sans,
        fontSize: 10,
        color: 'rgba(242, 240, 233, 0.4)',
        marginBottom: 24,
    },
    upgradeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    upgradeText: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: '#FFFFFF',
        letterSpacing: 1.5,
        fontWeight: 'bold',
    },

    // Sections
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(26,26,26,0.4)',
        letterSpacing: 1.5,
        marginBottom: 12,
        marginLeft: 12,
    },
    settingsGroup: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
        minHeight: 208,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(26,26,26,0.05)',
    },
    itemLast: {
        borderBottomWidth: 0,
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemLabel: {
        fontFamily: FONTS.SansMedium,
        fontSize: 14,
        color: COLORS.Ink,
        marginLeft: 12,
    },
    itemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemValue: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: 'rgba(26,26,26,0.4)',
        marginRight: 8,
    },

    // Sign Out
    signOutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.1)',
        marginTop: 8,
        marginBottom: 100,
    },
    signOutText: {
        fontFamily: FONTS.SansSemiBold,
        fontSize: 14,
        color: COLORS.Ink,
        marginLeft: 8,
    }
});

export default AureaMobileSettingsNative;