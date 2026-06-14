import { COLORS, FONTS } from '@/constants/AureaTheme';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import {
    Award,
    BookOpen,
    Calendar,
    Camera,
    ChevronLeft,
    ChevronRight,
    Edit3,
    Heart,
    MapPin,
    Star,
    TrendingUp
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import type { Tables } from '../lib/types';

/**
 * Aurea.ai - React Native Profile Screen
 * Implementation: Native Mobile (Expo/CLI)
 * Features: User Profile, Stats, Activity Summary
 * 
 * TODO: Connect real user data from your backend/state management
 * TODO: Implement edit profile functionality
 * TODO: Add profile image picker
 */

// ─── Sub-Components ───────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value }: any) => (
    <View style={styles.statCard}>
        <Icon size={18} color={COLORS.Gold} />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

const ProfileMenuItem = ({ icon: Icon, label, value, onPress, isLast }: any) => (
    <TouchableOpacity
        style={[styles.menuItem, isLast && styles.menuItemLast]}
        onPress={onPress}
        activeOpacity={0.7}
    >
        <View style={styles.menuItemLeft}>
            <View style={styles.menuIconContainer}>
                <Icon size={18} color="rgba(26,26,26,0.5)" />
            </View>
            <Text style={styles.menuItemLabel}>{label}</Text>
        </View>
        <View style={styles.menuItemRight}>
            {value && <Text style={styles.menuItemValue}>{value}</Text>}
            <ChevronRight size={16} color="rgba(26,26,26,0.2)" />
        </View>
    </TouchableOpacity>
);

// ─── Main Component ───────────────────────────────────────────

const AureaProfileScreen = () => {
    const router = useRouter();
    const [profile, setProfile] = useState<Tables<'profiles'> | null>(null);
    const [email, setEmail] = useState('');
    const [stats, setStats] = useState({ totalEntries: 0, currentStreak: 0, longestStreak: 0, favoriteTopics: [] as string[] });
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                setLoading(true);
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;
                    setEmail(user.email || '');

                    // Fetch profile
                    const { data: prof } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('user_id', user.id)
                        .single();
                    if (prof) setProfile(prof);

                    // Fetch entry stats
                    const { data: entries } = await supabase
                        .from('entries')
                        .select('created_at, tags')
                        .eq('user_id', user.id)
                        .order('created_at', { ascending: false });

                    if (entries) {
                        // Total entries
                        const totalEntries = entries.length;

                        // Calculate current streak
                        let currentStreak = 0;
                        let longestStreak = 0;
                        let streak = 0;
                        const today = new Date();
                        const entryDates = [...new Set(entries.map(e => new Date(e.created_at).toDateString()))].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

                        for (let i = 0; i < entryDates.length; i++) {
                            const expected = new Date(today);
                            expected.setDate(today.getDate() - i);
                            if (entryDates[i] === expected.toDateString()) {
                                streak++;
                            } else {
                                break;
                            }
                        }
                        currentStreak = streak;
                        longestStreak = Math.max(currentStreak, streak);

                        // Favorite topics from tags
                        const tagCounts: Record<string, number> = {};
                        entries.forEach(e => {
                            (e.tags || []).forEach((t: string) => {
                                tagCounts[t] = (tagCounts[t] || 0) + 1;
                            });
                        });
                        const favoriteTopics = Object.entries(tagCounts)
                            .sort(([, a], [, b]) => b - a)
                            .slice(0, 5)
                            .map(([tag]) => tag);

                        setStats({ totalEntries, currentStreak, longestStreak, favoriteTopics });
                    }
                } catch (err) {
                    console.error('Profile load error:', err);
                } finally {
                    setLoading(false);
                }
            };
            loadData();
        }, [])
    );

    const memberSince = profile?.created_at ? new Date(profile.created_at).getFullYear().toString() : '';

    // Handlers
    const handleEditProfile = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleChangeAvatar = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleMenuPress = (item: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
                <ActivityIndicator size="small" color={COLORS.Gold} />
            </SafeAreaView>
        );
    }

    const avatarUrl = profile?.avatar_url || `https://api.dicebear.com/7.x/notionists/png?seed=${profile?.full_name || 'User'}`;
    const location = [profile?.shipping_city, profile?.shipping_zip].filter(Boolean).join(', ') || '';

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}>
                    <ChevronLeft size={24} color="rgba(26,26,26,0.4)" />
                </TouchableOpacity>
                <Text style={styles.headerLabel}>PROFILE</Text>
                <TouchableOpacity style={styles.editHeaderBtn} onPress={handleEditProfile}>
                    <Edit3 size={18} color="rgba(26,26,26,0.4)" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Avatar & Info */}
                <View style={styles.profileSection}>
                    <View style={styles.avatarWrapper}>
                        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                        <TouchableOpacity style={styles.cameraBtn} onPress={handleChangeAvatar}>
                            <Camera size={14} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.userName}>{profile?.full_name || 'Your Name'}</Text>
                    <Text style={styles.userEmail}>{email}</Text>

                    {location ? (
                        <View style={styles.locationRow}>
                            <MapPin size={12} color="rgba(26,26,26,0.4)" />
                            <Text style={styles.locationText}>{location}</Text>
                        </View>
                    ) : null}

                    {memberSince ? (
                        <View style={styles.memberBadge}>
                            <Text style={styles.memberBadgeText}>MEMBER SINCE {memberSince}</Text>
                        </View>
                    ) : null}
                </View>

                {/* ─── Stats Cards ─── */}
                <View style={styles.statsSection}>
                    <Text style={styles.sectionTitle}>YOUR JOURNEY</Text>
                    <View style={styles.statsRow}>
                        <StatCard
                            icon={BookOpen}
                            label="Entries"
                            value={stats.totalEntries}
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Streak"
                            value={`${stats.currentStreak}d`}
                        />
                        <StatCard
                            icon={Award}
                            label="Best"
                            value={`${stats.longestStreak}d`}
                        />
                    </View>
                </View>

                {/* ─── Favorite Topics ─── */}
                <View style={styles.topicsSection}>
                    <Text style={styles.sectionTitle}>TOP THEMES</Text>
                    <View style={styles.topicsRow}>
                        {stats.favoriteTopics.map((topic, i) => (
                            <View key={i} style={styles.topicChip}>
                                <Text style={styles.topicText}>{topic}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* ─── Menu Items ─── */}
                <View style={styles.menuSection}>
                    <Text style={styles.sectionTitle}>ACCOUNT</Text>
                    <View style={styles.menuGroup}>
                        <ProfileMenuItem
                            icon={Edit3}
                            label="Edit Profile"
                            onPress={() => handleMenuPress('edit-profile')}
                        />
                        <ProfileMenuItem
                            icon={Star}
                            label="Favorites"
                            value={`${stats.totalEntries}`}
                            onPress={() => handleMenuPress('favorites')}
                        />
                        <ProfileMenuItem
                            icon={Calendar}
                            label="Activity Log"
                            onPress={() => handleMenuPress('activity')}
                        />
                        <ProfileMenuItem
                            icon={Heart}
                            label="Wellness Report"
                            onPress={() => handleMenuPress('wellness')}
                            isLast
                        />
                    </View>
                </View>

                {/* Bottom Spacer */}
                <View style={{ height: 60 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

// ─── Styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.Bone,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    headerLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        fontWeight: '800',
        color: COLORS.Gold,
        letterSpacing: 2,
    },
    backBtn: {
        padding: 12,
    },
    editHeaderBtn: {
        padding: 12,
    },

    // Profile Section
    profileSection: {
        alignItems: 'center',
        paddingTop: 20,
        paddingBottom: 32,
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#ddd',
        borderWidth: 3,
        borderColor: COLORS.Surface,
    },
    cameraBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.Gold,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: COLORS.Bone,
    },
    userName: {
        fontFamily: FONTS.Serif,
        fontSize: 28,
        color: COLORS.Ink,
        marginBottom: 4,
    },
    userEmail: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: 'rgba(26,26,26,0.4)',
        marginBottom: 8,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    locationText: {
        fontFamily: FONTS.Sans,
        fontSize: 12,
        color: 'rgba(26,26,26,0.4)',
        marginLeft: 4,
    },
    bio: {
        fontFamily: FONTS.SerifItalic,
        fontSize: 16,
        color: 'rgba(26,26,26,0.6)',
        textAlign: 'center',
        marginBottom: 16,
        paddingHorizontal: 20,
        lineHeight: 24,
    },
    memberBadge: {
        backgroundColor: 'rgba(212, 163, 115, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    memberBadgeText: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        color: COLORS.Gold,
        letterSpacing: 1.5,
        fontWeight: '800',
    },

    // Stats
    statsSection: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: 'rgba(26,26,26,0.4)',
        letterSpacing: 1.5,
        marginBottom: 12,
        marginLeft: 4,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.Surface,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
    },
    statValue: {
        fontFamily: FONTS.SansBold,
        fontSize: 22,
        color: COLORS.Ink,
        marginTop: 8,
    },
    statLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        color: 'rgba(26,26,26,0.4)',
        letterSpacing: 1,
        marginTop: 4,
        textTransform: 'uppercase',
    },

    // Topics
    topicsSection: {
        marginBottom: 32,
    },
    topicsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    topicChip: {
        backgroundColor: COLORS.Surface,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
    },
    topicText: {
        fontFamily: FONTS.SansMedium,
        fontSize: 13,
        color: COLORS.Ink,
    },

    // Menu
    menuSection: {
        marginBottom: 32,
    },
    menuGroup: {
        backgroundColor: COLORS.Surface,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(26,26,26,0.05)',
    },
    menuItemLast: {
        borderBottomWidth: 0,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(26,26,26,0.03)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuItemLabel: {
        fontFamily: FONTS.SansMedium,
        fontSize: 14,
        color: COLORS.Ink,
    },
    menuItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuItemValue: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: 'rgba(26,26,26,0.4)',
        marginRight: 8,
    },
});

export default AureaProfileScreen;
