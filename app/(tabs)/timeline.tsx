// Timeline — "Life Map"
// PRD Section 4.6: Horizontal scroll with "River of Mood" graph

import { NoiseBackground } from '@/components/ui/NoiseBackground';
import { PaperCard } from '@/components/ui/PaperCard';
import { COLORS, FONTS, SPACING } from '@/constants/AureaTheme';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { supabase } from '../../lib/supabase';

const { width, height } = Dimensions.get('window');

type MonthData = { label: string; mood: number; entries: number; highlight: string };

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MOOD_EMOJIS = ['🌧️', '😰', '☁️', '😐', '🌤️', '😊', '😌', '🌸', '⚡', '🎉', '☀️'];

function moodToEmoji(mood: number): string {
    const idx = Math.min(Math.floor(mood * 10), 10);
    return MOOD_EMOJIS[idx] || '😐';
}

const GRAPH_HEIGHT = 200;
const GRAPH_PADDING = 40;

// Generate curve path
function generateCurvePath(months: MonthData[]): string {
    const points = months.map((m, i) => ({
        x: 50 + i * 100,
        y: GRAPH_HEIGHT - GRAPH_PADDING - m.mood * (GRAPH_HEIGHT - GRAPH_PADDING * 2),
    }));

    if (points.length < 2) return '';

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
        const cp1x = points[i].x + 50;
        const cp1y = points[i].y;
        const cp2x = points[i + 1].x - 50;
        const cp2y = points[i + 1].y;
        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${points[i + 1].x} ${points[i + 1].y}`;
    }

    return path;
}

export default function TimelineScreen() {
    const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
    const lastHapticMonth = useRef<number>(-1);
    const [months, setMonths] = useState<MonthData[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [availableYears, setAvailableYears] = useState<string[]>([new Date().getFullYear().toString()]);

    // Fetch monthly aggregates from Supabase
    useFocusEffect(
        useCallback(() => {
            const fetchTimeline = async () => {
                setLoading(true);
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) return;

                    const { data: entries } = await supabase
                        .from('entries')
                        .select('created_at, mood_score')
                        .eq('user_id', user.id)
                        .order('created_at', { ascending: true });

                    if (!entries || entries.length === 0) {
                        setMonths([]);
                        setLoading(false);
                        return;
                    }

                    // Discover available years
                    const years = [...new Set(entries.map(e => new Date(e.created_at).getFullYear().toString()))].sort();
                    setAvailableYears(years);
                    if (!years.includes(selectedYear)) setSelectedYear(years[years.length - 1]);

                    // Aggregate by month for selected year
                    const yearEntries = entries.filter(e => new Date(e.created_at).getFullYear().toString() === selectedYear);
                    const monthMap: Record<number, { total: number; moodSum: number; count: number }> = {};
                    yearEntries.forEach(e => {
                        const m = new Date(e.created_at).getMonth();
                        if (!monthMap[m]) monthMap[m] = { total: 0, moodSum: 0, count: 0 };
                        monthMap[m].total++;
                        if (e.mood_score !== null) {
                            monthMap[m].moodSum += e.mood_score;
                            monthMap[m].count++;
                        }
                    });

                    const monthData: MonthData[] = Object.keys(monthMap)
                        .map(Number)
                        .sort((a, b) => a - b)
                        .map(m => {
                            const avg = monthMap[m].count > 0 ? monthMap[m].moodSum / monthMap[m].count : 0.5;
                            return {
                                label: MONTH_LABELS[m],
                                mood: Math.max(0, Math.min(1, avg)),
                                entries: monthMap[m].total,
                                highlight: moodToEmoji(avg),
                            };
                        });

                    setMonths(monthData);
                } catch (err) {
                    console.error('Timeline fetch error:', err);
                } finally {
                    setLoading(false);
                }
            };
            fetchTimeline();
        }, [selectedYear])
    );

    const GRAPH_WIDTH = Math.max(months.length * 100, width);
    const curvePath = generateCurvePath(months);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const currentMonth = Math.floor(offsetX / 100);

        if (currentMonth !== lastHapticMonth.current && currentMonth >= 0 && currentMonth < months.length) {
            lastHapticMonth.current = currentMonth;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    const points = months.map((m, i) => ({
        x: 50 + i * 100,
        y: GRAPH_HEIGHT - GRAPH_PADDING - m.mood * (GRAPH_HEIGHT - GRAPH_PADDING * 2),
    }));

    return (
        <NoiseBackground style={styles.container}>
            {/* Header */}
            <Animated.View entering={FadeInUp.duration(500)} style={styles.header}>
                <Text style={styles.title}>Life Map</Text>
                <Text style={styles.subtitle}>Your journey through {selectedYear}</Text>
            </Animated.View>

            {/* Year Selector */}
            <View style={styles.yearSelector}>
                {availableYears.map((year) => (
                    <Pressable
                        key={year}
                        style={[styles.yearChip, year === selectedYear && styles.yearChipActive]}
                        onPress={() => { setSelectedYear(year); setSelectedMonth(null); }}
                    >
                        <Text style={[styles.yearText, year === selectedYear && styles.yearTextActive]}>
                            {year}
                        </Text>
                    </Pressable>
                ))}
            </View>

            {/* Loading/Empty States */}
            {loading ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
                    <ActivityIndicator size="small" color={COLORS.Gold} />
                </View>
            ) : months.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 }}>
                    <Text style={{ fontFamily: FONTS.Serif, fontSize: 18, color: COLORS.Ink, textAlign: 'center', opacity: 0.5 }}>
                        No entries yet for {selectedYear}.{"\n"}Start journaling to see your timeline.
                    </Text>
                </View>
            ) : (
                <>

                    {/* Timeline Graph */}
                    <Animated.View entering={FadeIn.delay(200).duration(600)}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={[styles.graphContainer, { width: GRAPH_WIDTH }]}
                            onScroll={handleScroll}
                            scrollEventThrottle={50}
                            decelerationRate="fast"
                            snapToInterval={100}
                        >
                            <Svg width={GRAPH_WIDTH} height={GRAPH_HEIGHT}>
                                <Defs>
                                    <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <Stop offset="0%" stopColor={COLORS.Gold} stopOpacity={0.6} />
                                        <Stop offset="50%" stopColor={COLORS.Indigo} stopOpacity={0.8} />
                                        <Stop offset="100%" stopColor={COLORS.Gold} stopOpacity={0.6} />
                                    </LinearGradient>
                                </Defs>

                                {/* Curve line */}
                                <Path
                                    d={curvePath}
                                    fill="none"
                                    stroke="url(#lineGradient)"
                                    strokeWidth={3}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                {/* Entry dots */}
                                {points.map((point, index) => (
                                    <Circle
                                        key={index}
                                        cx={point.x}
                                        cy={point.y}
                                        r={selectedMonth === index ? 8 : 5}
                                        fill={selectedMonth === index ? COLORS.Indigo : COLORS.Gold}
                                        opacity={selectedMonth === index ? 1 : 0.8}
                                        onPress={() => setSelectedMonth(index)}
                                    />
                                ))}
                            </Svg>

                            {/* Month labels */}
                            <View style={styles.monthLabels}>
                                {months.map((month, index) => (
                                    <Pressable
                                        key={month.label}
                                        onPress={() => setSelectedMonth(index)}
                                        style={[styles.monthLabelContainer, { left: 50 + index * 100 - 25 }]}
                                    >
                                        <Text style={styles.monthEmoji}>{month.highlight}</Text>
                                        <Text
                                            style={[
                                                styles.monthLabel,
                                                selectedMonth === index && styles.monthLabelActive,
                                            ]}
                                        >
                                            {month.label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </ScrollView>
                    </Animated.View>

                    {/* Selected Month Detail */}
                    {selectedMonth !== null && selectedMonth < months.length && (
                        <Animated.View entering={FadeInUp.duration(300)} style={styles.detailSection}>
                            <PaperCard style={styles.detailCard}>
                                <View style={styles.detailHeader}>
                                    <Text style={styles.detailMonth}>
                                        {months[selectedMonth].highlight} {months[selectedMonth].label} {selectedYear}
                                    </Text>
                                    <View style={styles.moodBadge}>
                                        <Text style={styles.moodBadgeText}>
                                            {Math.round(months[selectedMonth].mood * 100)}% Positive
                                        </Text>
                                    </View>
                                </View>
                                <Text style={styles.detailEntries}>
                                    {months[selectedMonth].entries} entries written
                                </Text>
                                <View style={styles.detailStats}>
                                    <View style={styles.stat}>
                                        <Text style={styles.statLabel}>Most Common</Text>
                                        <Text style={styles.statValue}>Gratitude</Text>
                                    </View>
                                    <View style={styles.statDivider} />
                                    <View style={styles.stat}>
                                        <Text style={styles.statLabel}>Longest Streak</Text>
                                        <Text style={styles.statValue}>7 days</Text>
                                    </View>
                                </View>
                            </PaperCard>
                        </Animated.View>
                    )}

                </>)}

            {/* Bottom Spacer */}
            <View style={{ flex: 1 }} />
            <View style={{ height: 100 }} />
        </NoiseBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: SPACING.lg,
        marginBottom: SPACING.md,
    },
    title: {
        fontFamily: FONTS.Serif,
        fontSize: 34,
        color: COLORS.Ink,
    },
    subtitle: {
        fontFamily: FONTS.Mono,
        fontSize: 13,
        color: COLORS.Ink,
        opacity: 0.4,
        marginTop: 4,
    },
    // Year Selector
    yearSelector: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.lg,
        gap: 8,
        marginBottom: SPACING.lg,
    },
    yearChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: COLORS.Border,
    },
    yearChipActive: {
        backgroundColor: COLORS.Ink,
        borderColor: COLORS.Ink,
    },
    yearText: {
        fontFamily: FONTS.Mono,
        fontSize: 13,
        color: COLORS.Ink,
        opacity: 0.5,
    },
    yearTextActive: {
        color: COLORS.Bone,
        opacity: 1,
    },
    // Graph
    graphContainer: {
        paddingHorizontal: SPACING.lg,
        height: GRAPH_HEIGHT + 60,
    },
    monthLabels: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 50,
    },
    monthLabelContainer: {
        position: 'absolute',
        width: 50,
        alignItems: 'center',
    },
    monthEmoji: {
        fontSize: 16,
        marginBottom: 2,
    },
    monthLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 11,
        color: COLORS.Ink,
        opacity: 0.4,
    },
    monthLabelActive: {
        opacity: 1,
        color: COLORS.Indigo,
    },
    // Detail
    detailSection: {
        paddingHorizontal: SPACING.lg,
        marginTop: SPACING.md,
    },
    detailCard: {
        padding: SPACING.lg,
    },
    detailHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    detailMonth: {
        fontFamily: FONTS.Serif,
        fontSize: 22,
        color: COLORS.Ink,
    },
    moodBadge: {
        backgroundColor: `${COLORS.Indigo}15`,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    moodBadgeText: {
        fontFamily: FONTS.Mono,
        fontSize: 11,
        color: COLORS.Indigo,
    },
    detailEntries: {
        fontFamily: FONTS.Sans,
        fontSize: 14,
        color: COLORS.Ink,
        opacity: 0.5,
        marginBottom: 16,
    },
    detailStats: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    stat: {
        flex: 1,
    },
    statLabel: {
        fontFamily: FONTS.Mono,
        fontSize: 10,
        color: COLORS.Ink,
        opacity: 0.4,
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    statValue: {
        fontFamily: FONTS.SansSemiBold,
        fontSize: 15,
        color: COLORS.Ink,
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: COLORS.Border,
        marginHorizontal: 16,
    },
});
