import { COLORS, FONTS } from '@/constants/AureaTheme';
import { useFocusEffect, useRouter } from 'expo-router';
import { Mic, MoreHorizontal, Sun } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import type { Tables } from '../../lib/types';

type Entry = Tables<'entries'>;

const { width } = Dimensions.get('window');

const AureaMobileHomeNative = () => {
    const router = useRouter();
    const [index, setIndex] = useState(0);
    const [fadeAnim] = useState(new Animated.Value(1));
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('');

    const prompts = [
        { pre: "What is one thing that made you", highlight: "smile", post: "today?" },
        { pre: "Who is someone you are", highlight: "grateful", post: "for right now?" },
        { pre: "What is a memory you want to", highlight: "keep", post: "forever?" },
    ];

    // Fetch entries from Supabase
    const fetchEntries = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Fetch profile name
            const { data: profile } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('user_id', user.id)
                .single();
            if (profile?.full_name) setUserName(profile.full_name.split(' ')[0]);

            // Fetch recent entries
            const { data, error } = await supabase
                .from('entries')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5);

            if (!error && data) {
                setEntries(data);
            }
        } catch (err) {
            console.error('Error fetching entries:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Refresh entries when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchEntries();
        }, [fetchEntries])
    );

    useEffect(() => {
        const interval = setInterval(() => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }).start(() => {
                setIndex((prev) => (prev + 1) % prompts.length);
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 500,
                    useNativeDriver: true,
                }).start();
            });
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const currentPrompt = prompts[index];

    // Format date for display
    const getDateDisplay = () => {
        const now = new Date();
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
    };

    const getTimeOfDay = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'MORNING';
        if (hour < 17) return 'AFTERNOON';
        return 'EVENING';
    };

    const formatEntryDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'TODAY';
        if (diffDays === 1) return 'YESTERDAY';
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return `${months[date.getMonth()]} ${date.getDate()}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >

                {/* --- Header --- */}
                <View style={styles.header}>
                    <View>
                        <View style={styles.metaRow}>
                            <Sun size={12} color="#666" style={{ marginRight: 4 }} />
                            <Text style={styles.monoText}>{getTimeOfDay()}</Text>
                        </View>
                        <Text style={styles.dateText}>{getDateDisplay()}</Text>
                    </View>
                    <TouchableOpacity style={styles.avatarContainer} onPress={() => router.push('/profile')} activeOpacity={0.8}>
                        <Image
                            source={{ uri: 'https://api.dicebear.com/7.x/notionists/png?seed=Alex' }}
                            style={styles.avatar}
                        />
                    </TouchableOpacity>
                </View>

                {/* --- Daily Reflection Hero (Rotating) --- */}
                <TouchableOpacity style={styles.promptCard} activeOpacity={0.95} onPress={() => router.push('/capture')}>
                    <View style={styles.promptAccentBar} />
                    <View style={styles.promptHeader}>
                        <Text style={styles.promptLabel}>DAILY REFLECTION</Text>
                        <MoreHorizontal size={20} color="#999" />
                    </View>

                    <Animated.View style={{ opacity: fadeAnim }}>
                        <Text style={styles.promptTitle}>
                            {currentPrompt.pre} <Text style={styles.italicText}>{currentPrompt.highlight}</Text> {currentPrompt.post}
                        </Text>
                    </Animated.View>

                    <View style={styles.tapToRecord}>
                        <View style={styles.miniMic}>
                            <Mic size={14} color="#666" />
                        </View>
                        <Text style={styles.tapText}>Tap to record...</Text>
                    </View>
                </TouchableOpacity>

                {/* --- Feed Section --- */}
                <View style={styles.feedSection}>
                    <View style={styles.dividerContainer}>
                        <View style={styles.line} />
                        <Text style={styles.dividerText}>RECENT MEMORIES</Text>
                        <View style={styles.line} />
                    </View>

                    {loading ? (
                        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                            <ActivityIndicator size="small" color={COLORS.Gold} />
                        </View>
                    ) : entries.length === 0 ? (
                        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                            <Text style={[styles.monoText, { fontSize: 12, opacity: 0.5, textAlign: 'center' }]}>
                                No entries yet.{'\n'}Tap the prompt above to start writing.
                            </Text>
                        </View>
                    ) : (
                        entries.map((entry) => (
                            <EntryCard
                                key={entry.id}
                                date={formatEntryDate(entry.created_at)}
                                mood={entry.mood_emoji || '📝'}
                                title={entry.title || 'Untitled Entry'}
                                preview={entry.rewritten_content || entry.raw_content}
                                onPress={() => router.push({
                                    pathname: '/entry-reader',
                                    params: {
                                        id: entry.id,
                                        title: entry.title || 'Untitled Entry',
                                        date: formatEntryDate(entry.created_at),
                                        mood: entry.mood_emoji || '📝',
                                        preview: entry.rewritten_content || entry.raw_content,
                                    }
                                })}
                            />
                        ))
                    )}
                </View>

                <View style={{ height: 100 }} />

            </ScrollView>

        </SafeAreaView>
    );
};

// --- Sub-Components ---
const EntryCard = ({ date, mood, title, preview, onPress }: any) => (
    <TouchableOpacity style={styles.entryCard} activeOpacity={0.9} onPress={onPress}>
        <View style={styles.entryHeader}>
            <Text style={styles.entryDate}>{date}</Text>
            <Text style={styles.entryMood}>{mood}</Text>
        </View>
        <Text style={styles.entryTitle}>{title}</Text>
        <Text style={styles.entryPreview} numberOfLines={2}>{preview}</Text>
    </TouchableOpacity>
);

// --- Styles ---
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F0E9',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 60,
    },

    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 30,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
        opacity: 0.5,
    },
    monoText: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        letterSpacing: 1.5,
        color: COLORS.Ink,
        textTransform: 'uppercase',
    },
    dateText: {
        fontFamily: FONTS.Serif,
        fontSize: 32,
        color: COLORS.Ink,
    },
    avatarContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 2,
        borderColor: COLORS.Border,
        overflow: 'hidden',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },

    // Prompt Card
    promptCard: {
        backgroundColor: '#FFFDF9',
        borderRadius: 20,
        padding: 24,
        marginBottom: 30,
        borderWidth: 1,
        borderColor: COLORS.Border,
        overflow: 'hidden',
    },
    promptAccentBar: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: COLORS.Gold,
    },
    promptHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    promptLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        letterSpacing: 2,
        color: COLORS.Gold,
    },
    promptTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 26,
        color: COLORS.Ink,
        lineHeight: 36,
        marginBottom: 20,
    },
    italicText: {
        fontStyle: 'italic',
        color: COLORS.Gold,
    },
    tapToRecord: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        opacity: 0.4,
    },
    miniMic: {
        width: 28,
        height: 28,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#ccc',
        alignItems: 'center',
        justifyContent: 'center',
    },
    tapText: {
        fontFamily: FONTS.Sans,
        fontSize: 13,
        color: COLORS.Ink,
    },

    // Feed Section
    feedSection: {
        paddingTop: 10,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 12,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.Border,
    },
    dividerText: {
        fontFamily: FONTS.Mono,
        fontSize: 9,
        letterSpacing: 2,
        color: '#999',
    },

    // Entry Card
    entryCard: {
        backgroundColor: '#FFFDF9',
        borderRadius: 16,
        padding: 18,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.Border,
    },
    entryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    entryDate: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        letterSpacing: 1,
        color: '#999',
    },
    entryMood: {
        fontSize: 16,
    },
    entryTitle: {
        fontFamily: FONTS.Serif,
        fontSize: 18,
        color: COLORS.Ink,
        marginBottom: 6,
    },
    entryPreview: {
        fontFamily: FONTS.Sans,
        fontSize: 13,
        color: '#666',
        lineHeight: 19,
    },
});

export default AureaMobileHomeNative;