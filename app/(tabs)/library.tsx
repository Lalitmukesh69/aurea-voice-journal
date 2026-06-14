// Entries Library
// PRD Section 4.5: Two-column masonry grid with search and mood filters

import { NoiseBackground } from '@/components/ui/NoiseBackground';
import { PaperCard } from '@/components/ui/PaperCard';
import { COLORS, FONTS, RADII, SPACING } from '@/constants/AureaTheme';
import * as Haptics from 'expo-haptics';
import { useFocusEffect, useRouter } from 'expo-router';
import { Search, X } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { supabase } from '../../lib/supabase';
import type { Tables } from '../../lib/types';

type Entry = Tables<'entries'>;

const MOODS = [
    { label: 'All', emoji: '✨' },
    { label: 'Joy', emoji: '😊' },
    { label: 'Calm', emoji: '🌿' },
    { label: 'Anxiety', emoji: '😰' },
    { label: 'Gratitude', emoji: '🙏' },
    { label: 'Work', emoji: '💼' },
    { label: 'Love', emoji: '❤️' },
    { label: 'Sadness', emoji: '🌧️' },
];

export default function LibraryScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMood, setSelectedMood] = useState('All');
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch entries from Supabase
    const fetchEntries = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('entries')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setEntries(data);
            }
        } catch (err) {
            console.error('Error fetching entries:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchEntries();
        }, [fetchEntries])
    );

    // Client-side filtering
    const filteredEntries = entries.filter((entry) => {
        const matchesSearch =
            !searchQuery ||
            (entry.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.raw_content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesMood =
            selectedMood === 'All' ||
            (entry.mood_label || '').toLowerCase().includes(selectedMood.toLowerCase()) ||
            (entry.tags || []).some((t: string) =>
                t.toLowerCase().includes(selectedMood.toLowerCase()),
            );
        return matchesSearch && matchesMood;
    });

    const leftColumn = filteredEntries.filter((_, i) => i % 2 === 0);
    const rightColumn = filteredEntries.filter((_, i) => i % 2 === 1);

    const handleMoodSelect = (label: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSelectedMood(label);
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    };

    const handleCardPress = (entry: Entry) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push({
            pathname: '/entry-reader',
            params: {
                id: entry.id,
                title: entry.title || 'Untitled',
                date: formatDate(entry.created_at),
                mood: entry.mood_emoji || '📝',
                preview: entry.rewritten_content || entry.raw_content,
                tags: (entry.tags || []).join(','),
            },
        });
    };

    const handleClearSearch = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setSearchQuery('');
    };

    const renderColumn = (columnEntries: Entry[], startDelay: number) =>
        columnEntries.map((entry, index) => (
            <Animated.View
                key={entry.id}
                entering={FadeInDown.delay(startDelay + index * 80).duration(400)}
            >
                <Pressable onPress={() => handleCardPress(entry)}>
                    <PaperCard style={styles.entryCard}>
                        <View style={styles.entryHeader}>
                            <Text style={styles.entryDate}>
                                {formatDate(entry.created_at)}
                            </Text>
                            <Text style={styles.entryMood}>
                                {entry.mood_emoji || '📝'}
                            </Text>
                        </View>
                        <Text style={styles.entryTitle}>
                            {entry.title || 'Untitled'}
                        </Text>
                        <Text
                            style={styles.entryPreview}
                            numberOfLines={3}
                        >
                            {entry.rewritten_content || entry.raw_content}
                        </Text>
                        {entry.tags && entry.tags.length > 0 && (
                            <View style={styles.entryTags}>
                                {entry.tags.map((tag: string) => (
                                    <View key={tag} style={styles.tag}>
                                        <Text style={styles.tagText}>{tag}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </PaperCard>
                </Pressable>
            </Animated.View>
        ));

    return (
        <NoiseBackground style={styles.container}>
            {/* Search Bar */}
            <Animated.View
                entering={FadeIn.duration(400)}
                style={styles.searchContainer}
            >
                <View style={styles.searchBar}>
                    <Search size={18} color={COLORS.Ink} opacity={0.3} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search memories..."
                        placeholderTextColor="rgba(26,26,26,0.3)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <Pressable onPress={handleClearSearch}>
                            <X size={16} color={COLORS.Ink} opacity={0.4} />
                        </Pressable>
                    )}
                </View>
            </Animated.View>

            {/* Mood Filter Chips */}
            <View style={styles.chipsWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsContainer}
                >
                    {MOODS.map((mood) => (
                        <Pressable
                            key={mood.label}
                            onPress={() => handleMoodSelect(mood.label)}
                            style={[
                                styles.chip,
                                selectedMood === mood.label && styles.chipActive,
                            ]}
                        >
                            <Text style={styles.chipEmoji}>{mood.emoji}</Text>
                            <Text
                                style={[
                                    styles.chipText,
                                    selectedMood === mood.label &&
                                    styles.chipTextActive,
                                ]}
                            >
                                {mood.label}
                            </Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>

            {/* Content */}
            {loading ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <ActivityIndicator size="small" color={COLORS.Gold} />
                </View>
            ) : filteredEntries.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
                    <Text style={{ fontFamily: FONTS.Serif, fontSize: 18, color: COLORS.Ink, textAlign: 'center', opacity: 0.5 }}>
                        {entries.length === 0 ? 'No entries yet.\nStart writing to fill your library.' : 'No entries match your search.'}
                    </Text>
                </View>
            ) : (
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.masonryContainer}>
                        <View style={styles.masonryColumn}>
                            {renderColumn(leftColumn, 100)}
                        </View>
                        <View style={styles.masonryColumn}>
                            {renderColumn(rightColumn, 150)}
                        </View>
                    </View>

                    <View style={{ height: 120 }} />
                </ScrollView>
            )}
        </NoiseBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    // Search
    searchContainer: {
        paddingTop: 60,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.sm,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.Surface,
        borderRadius: RADII.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        gap: 10,
        borderWidth: 1,
        borderColor: COLORS.Border,
    },
    searchInput: {
        flex: 1,
        fontFamily: FONTS.Sans,
        fontSize: 15,
        color: COLORS.Ink,
        padding: 0,
    },
    // Chips
    chipsWrapper: {
        marginBottom: SPACING.sm,
    },
    chipsContainer: {
        paddingHorizontal: SPACING.lg,
        gap: 8,
        paddingVertical: 4,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: RADII.pill,
        backgroundColor: COLORS.Surface,
        borderWidth: 1,
        borderColor: COLORS.Border,
    },
    chipActive: {
        backgroundColor: COLORS.Ink,
        borderColor: COLORS.Ink,
    },
    chipEmoji: {
        fontSize: 14,
    },
    chipText: {
        fontFamily: FONTS.SansMedium,
        fontSize: 13,
        color: COLORS.Ink,
    },
    chipTextActive: {
        color: COLORS.Bone,
    },
    // Grid
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
    },
    masonryContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    masonryColumn: {
        flex: 1,
        gap: 12,
    },
    // Entry Cards
    entryCard: {
        padding: SPACING.md,
        minHeight: 160,
        justifyContent: 'flex-start' as const,
        overflow: 'hidden',
    },
    entryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    entryDate: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: COLORS.Ink,
        opacity: 0.4,
    },
    entryMood: {
        fontSize: 18,
    },
    entryTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 16,
        color: COLORS.Ink,
        marginBottom: 6,
    },
    entryPreview: {
        fontFamily: FONTS.Sans,
        fontSize: 13,
        color: COLORS.Ink,
        opacity: 0.5,
        lineHeight: 19,
        marginBottom: 10,
    },
    entryTags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
    },
    tag: {
        backgroundColor: `${COLORS.Gold}15`,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: RADII.pill,
    },
    tagText: {
        fontFamily: FONTS.Sans,
        fontSize: 10,
        color: COLORS.Gold,
    },
});
