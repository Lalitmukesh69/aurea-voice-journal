import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    AlignLeft,
    ArrowLeft,
    Bookmark,
    ChevronLeft,
    ChevronRight,
    Edit3,
    Share2,
    Sparkles,
    Trash2,
} from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
    Animated,
    PanResponder,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Aurea.ai - React Native Entry Reader
 * Features: Aurea/Raw toggle, Swipe navigation, AI Insights card.
 */

// All entries with both aurea and raw versions
const ALL_ENTRIES = [
    {
        title: 'Morning Reflection',
        date: 'OCT 14',
        mood: '☀️ GRATEFUL',
        chapter: 'CHAPTER 5: DAILY RITUALS',
        tags: ['morning', 'gratitude'],
        aurea: 'The golden sunlight filtered through my window, painting intricate patterns on the wall. I sat there for a moment, coffee in hand, feeling the warmth seep into my fingers.\n\nThere\'s something sacred about mornings like this — the kind where the world hasn\'t yet demanded anything from you. No notifications, no urgency, just the gentle hum of life waking up.\n\nToday, I\'m grateful for slowness. For the luxury of a moment that belongs only to me.',
        raw: 'Woke up early. Sun was nice through the window. Had coffee. Felt calm for once. No rush today which is rare. Grateful for a slow morning.',
        insight: '"You\'ve written about mornings 5 times this month. They seem to be your anchor — the ritual that grounds everything else."',
    },
    {
        title: 'A heavy morning',
        date: 'YESTERDAY',
        mood: '☁️ ANXIOUS',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['anxiety', 'productivity'],
        aurea: 'Woke up feeling a bit behind on everything. The coffee helped, but the anxiety lingered until I finally sat down and wrote out everything on my mind.\n\nThere\'s something about transferring worry from your head to paper. It doesn\'t solve anything, but it creates distance. You become an observer of your own anxiety rather than a participant.\n\nI tackled the easiest task first. Then the next. By noon, the heaviness had lifted. Not completely, but enough.',
        raw: 'Bad morning. Anxious about everything. Made a list and started knocking things out one by one. Felt better by lunch.',
        insight: '"When anxiety appears, you consistently turn to writing as a coping mechanism. This pattern is your superpower."',
    },
    {
        title: 'The Breakthrough',
        date: 'OCT 12',
        mood: '⚡ INSPIRED',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['work', 'creativity'],
        aurea: 'Finally cracked the code on the project. It wasn\'t about adding more, it was about stripping away.\n\nI went back to the office and deleted half the codebase. What remained was elegant. Purposeful. Every line of code had a reason to exist.\n\nSometimes destruction is the most creative act.',
        raw: 'Project finally clicked. Deleted a ton of code and it works better now. Demo went great. Should\'ve simplified weeks ago.',
        insight: '"This is the third time this week you\'ve mentioned \'flow\'. It seems simplification is becoming a vital anchor."',
    },
    {
        title: 'Quiet Sunday',
        date: 'OCT 10',
        mood: '🌿 CALM',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['rest', 'peace'],
        aurea: 'A rare day of doing absolutely nothing. Watched the rain hit the window for an hour.\n\nNo agenda, no to-do list, no guilt. Just existence in its purest form.\n\nI made pancakes at 2 PM because time had lost all meaning in the most wonderful way. These days feel like a luxury, but maybe they\'re a necessity.',
        raw: 'Did nothing all day. Watched rain. Made pancakes at 2pm. Read a book. Listened to old music. Best day in weeks.',
        insight: '"Rest days like this appear roughly once a month in your journal. Your body seems to know when it needs to reset."',
    },
    {
        title: 'Family Dinner',
        date: 'OCT 8',
        mood: '❤️ WARM',
        chapter: 'CHAPTER 3: ROOTS & BRANCHES',
        tags: ['family', 'love'],
        aurea: 'We gathered around the old wooden table, laughter echoing through the hall. Mom\'s pasta filled the room with a warmth that went beyond temperature.\n\nMy sister brought her guitar. She played a song she wrote. It was imperfect and halting and absolutely wonderful.\n\nThese are the moments I want to keep. Not the polished ones, but the raw ones.',
        raw: 'Dinner at mom\'s. She made pasta. Dad told the fish story again lol. Sis played guitar, she\'s getting better. Good night with family.',
        insight: '"Family entries carry a distinct warmth in your writing. These seem to recharge you for the week ahead."',
    },
    {
        title: 'Creative Flow',
        date: 'OCT 5',
        mood: '✨ ELECTRIC',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['creativity', 'flow'],
        aurea: 'When ideas connect like constellations forming in a vast sky of thought, you know you\'re in the flow. Today was one of those rare, electric days.\n\nI worked for six hours straight. No lunch, no phone, no awareness of time passing.\n\nThis is why I create. Not for the output, but for this feeling — the feeling of being a conduit for something bigger than yourself.',
        raw: 'Got into a crazy flow state today. Worked 6 hours without stopping. Forgot to eat lunch. The design came together like magic.',
        insight: '"Flow states correlate with your best creative output. You tend to enter them after periods of rest."',
    },
    {
        title: 'Rainy Afternoon',
        date: 'OCT 3',
        mood: '🌧️ COZY',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['weather', 'reading'],
        aurea: 'The patter of rain against glass creates a symphony of its own. I pulled a blanket around my shoulders and watched from the window.\n\nI made tea. Earl Grey, the kind that smells like bergamot and nostalgia. Opened a book I\'ve been meaning to read for months.\n\nThere\'s a word in Danish — "hygge" — that describes this feeling. The coziness of being sheltered while the world rages outside.',
        raw: 'Rainy day. Stayed in with tea and a book. Very hygge. Didn\'t do anything productive and didn\'t care. Perfect afternoon.',
        insight: '"Rain seems to trigger your most contemplative writing. Three of your most reflective entries happened on rainy days."',
    },
    {
        title: 'New Beginnings',
        date: 'OCT 1',
        mood: '🌅 HOPEFUL',
        chapter: 'CHAPTER 4: THE STARTUP YEARS',
        tags: ['fresh start', 'running'],
        aurea: 'Every sunrise whispers the promise of a fresh start. Today I chose to listen.\n\nI went for a run at first light. The streets were empty, the air was cool, and my feet found a rhythm that felt like forgiveness.\n\nBy the time I got home, something had shifted. The regrets were still there, but they felt smaller. Manageable. Today, I begin again.',
        raw: 'Went running this morning. Decided to stop dwelling on last month\'s mistakes. Fresh start. Feeling lighter.',
        insight: '"You write about \'beginnings\' at the start of each month. It\'s become an unconscious ritual of renewal."',
    },
];

const SWIPE_THRESHOLD = 60;

export default function EntryReaderScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        title: string;
        date: string;
        mood: string;
        preview: string;
        tags: string;
    }>();

    // Find starting index based on route param title
    const startIndex = Math.max(
        0,
        ALL_ENTRIES.findIndex((e) => e.title === params.title),
    );

    const [currentIndex, setCurrentIndex] = useState(startIndex);
    const [viewMode, setViewMode] = useState<'aurea' | 'raw'>('aurea');
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const scrollRef = useRef<ScrollView>(null);

    const entry = ALL_ENTRIES[currentIndex];

    const animateTransition = (newIndex: number) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // Fade out
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
        }).start(() => {
            setCurrentIndex(newIndex);
            scrollRef.current?.scrollTo({ y: 0, animated: false });
            // Fade in
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();
        });
    };

    const goNext = () => {
        if (currentIndex < ALL_ENTRIES.length - 1) {
            animateTransition(currentIndex + 1);
        }
    };

    const goPrev = () => {
        if (currentIndex > 0) {
            animateTransition(currentIndex - 1);
        }
    };

    // Swipe gesture
    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 40;
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dx < -SWIPE_THRESHOLD) {
                    goNext();
                } else if (gestureState.dx > SWIPE_THRESHOLD) {
                    goPrev();
                }
            },
        }),
    ).current;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                    <ArrowLeft size={24} color="#1A1A1A" />
                </TouchableOpacity>

                {/* Segmented Control */}
                <View style={styles.segmentedControl}>
                    <TouchableOpacity
                        onPress={() => setViewMode('aurea')}
                        style={[styles.segment, viewMode === 'aurea' && styles.segmentActive]}
                    >
                        <Sparkles size={12} color={viewMode === 'aurea' ? '#1A1A1A' : '#999'} />
                        <Text style={[styles.segmentText, viewMode === 'aurea' && styles.segmentTextActive]}>AUREA</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setViewMode('raw')}
                        style={[styles.segment, viewMode === 'raw' && styles.segmentActive]}
                    >
                        <AlignLeft size={12} color={viewMode === 'raw' ? '#1A1A1A' : '#999'} />
                        <Text style={[styles.segmentText, viewMode === 'raw' && styles.segmentTextActive]}>RAW</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.headerBtn}>
                    <Bookmark size={20} color="rgba(26,26,26,0.2)" />
                </TouchableOpacity>
            </View>

            <Animated.View style={{ flex: 1, opacity: fadeAnim }} {...panResponder.panHandlers}>
                <ScrollView
                    ref={scrollRef}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Meta */}
                    <View style={styles.meta}>
                        <Text style={styles.chapterText}>{entry.chapter}</Text>
                        <Text style={styles.titleText}>{entry.title}</Text>
                        <View style={styles.badgeRow}>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{entry.date}</Text>
                            </View>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{entry.mood}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Tags */}
                    {entry.tags.length > 0 && (
                        <View style={styles.tagsRow}>
                            {entry.tags.map((tag) => (
                                <View key={tag} style={styles.tag}>
                                    <Text style={styles.tagText}>{tag}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Reader Body */}
                    <View style={styles.readerBody}>
                        {viewMode === 'aurea' ? (
                            <Text style={styles.aureaText}>{entry.aurea}</Text>
                        ) : (
                            <View style={styles.rawContainer}>
                                <Text style={styles.rawText}>{entry.raw}</Text>
                            </View>
                        )}
                    </View>

                    {/* AI Insight */}
                    <View style={styles.insightCard}>
                        <View style={styles.insightHeader}>
                            <Sparkles size={14} color="#D4A373" />
                            <Text style={styles.insightLabel}>AURI'S REFLECTION</Text>
                        </View>
                        <Text style={styles.insightBody}>{entry.insight}</Text>
                    </View>

                    {/* Footer Actions */}
                    <View style={styles.footer}>
                        <View style={styles.actionRow}>
                            <TouchableOpacity style={styles.actionBtn}>
                                <Edit3 size={20} color="#999" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.actionBtn}>
                                <Share2 size={20} color="#999" />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity>
                            <Trash2 size={20} color="rgba(239, 68, 68, 0.4)" />
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 120 }} />
                </ScrollView>
            </Animated.View>

            {/* Pagination Float */}
            <View style={styles.floatNav}>
                <TouchableOpacity
                    style={[styles.navCirc, currentIndex === 0 && styles.navCircDisabled]}
                    onPress={goPrev}
                    disabled={currentIndex === 0}
                >
                    <ChevronLeft size={20} color={currentIndex === 0 ? '#ccc' : '#1A1A1A'} />
                </TouchableOpacity>
                <View style={styles.dotRow}>
                    {ALL_ENTRIES.map((_, i) => (
                        <View
                            key={i}
                            style={[styles.dot, i === currentIndex && styles.dotActive]}
                        />
                    ))}
                </View>
                <TouchableOpacity
                    style={[styles.navCirc, currentIndex === ALL_ENTRIES.length - 1 && styles.navCircDisabled]}
                    onPress={goNext}
                    disabled={currentIndex === ALL_ENTRIES.length - 1}
                >
                    <ChevronRight size={20} color={currentIndex === ALL_ENTRIES.length - 1 ? '#ccc' : '#1A1A1A'} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F0E9', paddingTop: 70 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(26,26,26,0.03)',
    },
    headerBtn: { padding: 8 },
    segmentedControl: {
        flexDirection: 'row',
        backgroundColor: 'rgba(26,26,26,0.05)',
        borderRadius: 12,
        padding: 2,
    },
    segment: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 10,
        gap: 6,
    },
    segmentActive: {
        backgroundColor: '#FFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    segmentText: { fontSize: 10, fontWeight: '700', color: '#999', letterSpacing: 1 },
    segmentTextActive: { color: '#1A1A1A' },

    scrollContent: { padding: 24 },
    meta: { marginBottom: 24 },
    chapterText: { fontSize: 10, fontWeight: '800', color: '#D4A373', letterSpacing: 1.5, marginBottom: 12 },
    titleText: {
        fontSize: 36,
        color: '#1A1A1A',
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
    },
    badgeRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
    badge: {
        backgroundColor: '#FFF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
    },
    badgeText: { fontSize: 10, fontWeight: '700', color: '#1A1A1A', opacity: 0.4 },

    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    tag: {
        backgroundColor: 'rgba(212,163,115,0.12)',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 100,
    },
    tagText: {
        fontSize: 11,
        color: '#D4A373',
        fontWeight: '600',
    },

    readerBody: { minHeight: 300 },
    aureaText: {
        fontSize: 22,
        color: '#1A1A1A',
        lineHeight: 34,
        fontFamily: Platform.OS === 'ios' ? 'Instrument Serif' : 'serif',
    },
    rawContainer: {
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(26,26,26,0.05)',
    },
    rawText: { fontSize: 14, color: '#666', lineHeight: 22, fontStyle: 'italic' },

    insightCard: {
        backgroundColor: '#fffaf5',
        padding: 20,
        borderRadius: 24,
        marginTop: 40,
        borderLeftWidth: 4,
        borderLeftColor: '#D4A373',
    },
    insightHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    insightLabel: { fontSize: 10, fontWeight: '800', color: '#D4A373', letterSpacing: 1 },
    insightBody: { fontSize: 14, color: '#1A1A1A', opacity: 0.6, lineHeight: 20, fontStyle: 'italic' },

    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 40,
        paddingTop: 24,
        borderTopWidth: 1,
        borderTopColor: 'rgba(26,26,26,0.05)',
    },
    actionRow: { flexDirection: 'row', gap: 20 },
    actionBtn: { opacity: 0.4 },

    floatNav: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 24,
    },
    navCirc: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    navCircDisabled: {
        opacity: 0.4,
    },
    dotRow: { flexDirection: 'row', gap: 6 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(26,26,26,0.1)' },
    dotActive: { backgroundColor: '#1A1A1A' },
});