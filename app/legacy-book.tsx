import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Check,
    Layers,
    Palette,
    Rotate3D,
    Sparkles
} from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Aurea.ai - React Native Legacy Book Studio
 * Features: 3D Book Preview, Cover Customization, Chapter View, Progress
 */

const { width } = Dimensions.get('window');

export default function LegacyBookScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('design');
    const [bookTitle, setBookTitle] = useState("The Year of Change");
    const [authorName, setAuthorName] = useState("Alex Smith");
    const [bookColor, setBookColor] = useState("#4A5D4F");
    const [isOpen, setIsOpen] = useState(false);

    const openAnim = useRef(new Animated.Value(0)).current;

    const toggleBook = () => {
        const toValue = isOpen ? 0 : 1;
        Animated.spring(openAnim, {
            toValue,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        }).start();
        setIsOpen(!isOpen);
    };

    const rotateY = openAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '-45deg'],
    });

    const colors = ['#E07A5F', '#1A1A1A', '#4A5D4F', '#4338ca'];

    const chapters = [
        { title: "The Threshold", date: "JAN — FEB", count: 42 },
        { title: "Radical Change", date: "FEB — MAY", count: 58 },
        { title: "Finding Rhythm", date: "MAY — AUG", count: 47 },
        { title: "The Deep Work", date: "SEP — CURRENT", count: 6 },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <ArrowLeft size={24} color="rgba(26, 26, 26, 0.4)" />
                    </TouchableOpacity>
                    <View style={styles.headerMeta}>
                        <Text style={styles.studioLabel}>LEGACY STUDIO</Text>
                        <Text style={styles.draftLabel}>Draft #42</Text>
                    </View>
                </View>

                {/* 3D Book Stage */}
                <View style={styles.scene}>
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={toggleBook}
                        style={styles.bookBase}
                    >
                        {/* Back Cover */}
                        <View style={[styles.bookPart, styles.bookBack, { backgroundColor: bookColor }]} />

                        {/* Pages */}
                        <View style={styles.bookPages} />

                        {/* Spine */}
                        <View style={[styles.bookPart, styles.bookSpine, { backgroundColor: bookColor }]}>
                            <Text style={styles.spineText}>AUREA • 2025</Text>
                        </View>

                        {/* Front Cover (Animated) */}
                        <Animated.View
                            style={[
                                styles.bookPart,
                                styles.bookFront,
                                {
                                    backgroundColor: bookColor,
                                    transform: [
                                        { perspective: 1200 },
                                        { rotateY: rotateY },
                                    ],
                                },
                            ]}
                        >
                            <View style={styles.foilContent}>
                                <View style={styles.coverBorder} />
                                <View style={styles.titleWrapper}>
                                    <Text style={styles.coverTitle}>{bookTitle}</Text>
                                    <View style={styles.goldDivider} />
                                    <Text style={styles.coverVolume}>VOLUME I</Text>
                                </View>
                                <Text style={styles.coverAuthor}>{authorName}</Text>
                            </View>
                        </Animated.View>
                    </TouchableOpacity>

                    <View style={styles.hintContainer}>
                        <Rotate3D size={12} color="rgba(26, 26, 26, 0.3)" />
                        <Text style={styles.hintText}>TAP TO PEEK INSIDE</Text>
                    </View>
                </View>

                {/* Controls */}
                <View style={styles.controlPanel}>
                    <View style={styles.tabBar}>
                        <TouchableOpacity
                            style={[styles.tabBtn, activeTab === 'design' && styles.tabActive]}
                            onPress={() => setActiveTab('design')}
                        >
                            <Palette size={16} color={activeTab === 'design' ? "#1A1A1A" : "#999"} />
                            <Text style={[styles.tabText, activeTab === 'design' && styles.tabTextActive]}>Style</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tabBtn, activeTab === 'chapters' && styles.tabActive]}
                            onPress={() => setActiveTab('chapters')}
                        >
                            <Layers size={16} color={activeTab === 'chapters' ? "#1A1A1A" : "#999"} />
                            <Text style={[styles.tabText, activeTab === 'chapters' && styles.tabTextActive]}>Contents</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tabBtn, activeTab === 'details' && styles.tabActive]}
                            onPress={() => setActiveTab('details')}
                        >
                            <Check size={16} color={activeTab === 'details' ? "#1A1A1A" : "#999"} />
                            <Text style={[styles.tabText, activeTab === 'details' && styles.tabTextActive]}>Ready</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.contentContainer}>
                        {activeTab === 'design' && (
                            <View style={styles.pane}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.paneLabel}>COVER MATERIAL</Text>
                                    <Text style={styles.paneSubLabel}>Premium Linen</Text>
                                </View>
                                <View style={styles.colorRow}>
                                    {colors.map((c) => (
                                        <TouchableOpacity
                                            key={c}
                                            onPress={() => setBookColor(c)}
                                            style={[
                                                styles.colorCircle,
                                                { backgroundColor: c },
                                                bookColor === c && styles.colorCircleActive,
                                            ]}
                                        >
                                            {bookColor === c && <Check size={20} color="#FFF" />}
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <View style={styles.inputStack}>
                                    <Text style={styles.paneLabel}>BOOK TITLE</Text>
                                    <TextInput
                                        style={styles.inputPill}
                                        value={bookTitle}
                                        onChangeText={setBookTitle}
                                        placeholder="Enter Title..."
                                        placeholderTextColor="#999"
                                    />

                                    <Text style={[styles.paneLabel, { marginTop: 24 }]}>AUTHOR CREDITS</Text>
                                    <TextInput
                                        style={styles.inputPill}
                                        value={authorName}
                                        onChangeText={setAuthorName}
                                        placeholder="Author Name"
                                        placeholderTextColor="#999"
                                    />
                                </View>
                            </View>
                        )}

                        {activeTab === 'chapters' && (
                            <View style={styles.pane}>
                                <View style={styles.eraHeader}>
                                    <Sparkles size={14} color="#D4A373" />
                                    <Text style={styles.eraLabel}>AI-CURATED CHAPTERS</Text>
                                </View>
                                {chapters.map((chap, i) => (
                                    <TouchableOpacity key={i} style={styles.chapterCard}>
                                        <View>
                                            <Text style={styles.chapTitle}>{chap.title}</Text>
                                            <Text style={styles.chapDate}>{chap.date}</Text>
                                        </View>
                                        <View style={styles.entryCounter}>
                                            <Text style={styles.entryCount}>{chap.count}</Text>
                                            <Text style={styles.entryUnit}>ENTRIES</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {activeTab === 'details' && (
                            <View style={styles.pane}>
                                <View style={styles.progressCard}>
                                    <View style={styles.iconCircle}>
                                        <Sparkles size={24} color="#D4A373" />
                                    </View>
                                    <Text style={styles.progressTitle}>Your Journey, Bound</Text>
                                    <Text style={styles.progressBody}>
                                        Finish your reflection streak to unlock the physical hardcover edition of Volume I.
                                    </Text>

                                    <View style={styles.progressBarBg}>
                                        <View style={[styles.progressBarFill, { width: '42%' }]} />
                                    </View>
                                    <View style={styles.progressMeta}>
                                        <Text style={styles.goldMono}>42% COMPLETE</Text>
                                        <Text style={styles.goldMono}>212 TO GO</Text>
                                    </View>
                                </View>
                            </View>
                        )}
                    </View>

                    <TouchableOpacity style={styles.vaultBtn} activeOpacity={0.85}>
                        <Text style={styles.vaultBtnText}>Save Studio Draft</Text>
                        <Check size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F0E9' },
    scrollContent: { paddingBottom: 20 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 20,
        marginBottom: 10,
    },
    backBtn: { padding: 8, marginLeft: -8 },
    headerMeta: { alignItems: 'flex-end' },
    studioLabel: { fontSize: 10, fontWeight: '800', color: '#D4A373', letterSpacing: 1.5 },
    draftLabel: { fontSize: 11, color: 'rgba(26, 26, 26, 0.4)', marginTop: 2 },

    // 3D Scene
    scene: { height: 480, alignItems: 'center', justifyContent: 'center' },
    bookBase: { width: 220, height: 320, position: 'relative', transform: [{ rotateZ: '-2deg' }] },
    bookPart: { position: 'absolute', borderRadius: 4 },
    bookBack: {
        width: '100%', height: '100%', left: 0, top: 0,
        shadowColor: '#000', shadowOffset: { width: 10, height: 10 },
        shadowOpacity: 0.25, shadowRadius: 20, elevation: 12,
    },
    bookPages: {
        position: 'absolute', width: '96%', height: '96%',
        top: '2%', left: '2%', backgroundColor: '#FFF',
        borderTopRightRadius: 8, borderBottomRightRadius: 8,
        borderWidth: 1, borderColor: '#EEE',
    },
    bookSpine: {
        width: 34, height: '100%', left: -17,
        alignItems: 'center', justifyContent: 'center',
        borderTopLeftRadius: 6, borderBottomLeftRadius: 6,
        zIndex: 10,
    },
    spineText: {
        color: 'rgba(255, 255, 255, 0.25)', fontSize: 7,
        transform: [{ rotate: '-90deg' }], width: 100, textAlign: 'center', letterSpacing: 2,
    },
    bookFront: {
        width: '100%', height: '100%', left: 0, top: 0, zIndex: 20,
        borderTopRightRadius: 8, borderBottomRightRadius: 8,
        borderTopLeftRadius: 2, borderBottomLeftRadius: 2,
    },
    foilContent: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
    coverBorder: {
        position: 'absolute', top: 10, left: 10, right: 10, bottom: 10,
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)', borderRadius: 4,
    },
    titleWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    coverTitle: { fontSize: 28, color: '#F2F0E9', textAlign: 'center', fontWeight: '500' },
    goldDivider: { width: 40, height: 1, backgroundColor: '#D4A373', marginVertical: 14, opacity: 0.6 },
    coverVolume: { fontSize: 9, color: 'rgba(255, 255, 255, 0.4)', letterSpacing: 4, fontWeight: 'bold' },
    coverAuthor: { marginBottom: 12, fontSize: 14, color: 'rgba(255, 255, 255, 0.8)', fontStyle: 'italic' },
    hintContainer: { position: 'absolute', bottom: 30, flexDirection: 'row', alignItems: 'center', gap: 8 },
    hintText: { fontSize: 9, color: 'rgba(26, 26, 26, 0.3)', letterSpacing: 2, fontWeight: 'bold' },

    // Control Panel
    controlPanel: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 36, borderTopRightRadius: 36,
        shadowColor: '#000', shadowOffset: { width: 0, height: -12 },
        shadowOpacity: 0.08, shadowRadius: 30, elevation: 20,
        marginTop: -20,
    },
    tabBar: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: 'rgba(26, 26, 26, 0.04)' },
    tabBtn: {
        flex: 1, paddingVertical: 20, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'center', gap: 8,
        borderBottomWidth: 2, borderBottomColor: 'transparent',
    },
    tabActive: { borderBottomColor: '#1A1A1A' },
    tabText: { fontSize: 10, fontWeight: '900', color: '#BBB', textTransform: 'uppercase', letterSpacing: 1 },
    tabTextActive: { color: '#1A1A1A' },
    contentContainer: { padding: 24, minHeight: 300 },
    pane: { width: '100%' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
    paneLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(26, 26, 26, 0.4)', letterSpacing: 1.2 },
    paneSubLabel: { fontSize: 10, color: '#D4A373', fontWeight: '700' },
    colorRow: { flexDirection: 'row', gap: 14, marginBottom: 28 },
    colorCircle: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
    colorCircleActive: { borderWidth: 3, borderColor: '#1A1A1A', transform: [{ scale: 1.1 }] },
    inputStack: { gap: 4 },
    inputPill: {
        backgroundColor: '#F9F8F4', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 14,
        fontSize: 18, color: '#1A1A1A', marginTop: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.02)',
    },

    // Chapter Pane
    eraHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
    eraLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(26, 26, 26, 0.4)', letterSpacing: 1.5 },
    chapterCard: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#F9F8F4', padding: 18, borderRadius: 18, marginBottom: 12,
    },
    chapTitle: { fontSize: 18, fontWeight: '600', color: '#1A1A1A' },
    chapDate: { fontSize: 9, color: 'rgba(26, 26, 26, 0.3)', marginTop: 4, fontWeight: '600' },
    entryCounter: { alignItems: 'flex-end' },
    entryCount: { fontSize: 16, fontWeight: '900', color: 'rgba(26, 26, 26, 0.3)' },
    entryUnit: { fontSize: 8, color: 'rgba(26, 26, 26, 0.2)', fontWeight: 'bold' },

    // Details Pane
    progressCard: { backgroundColor: '#F9F8F4', padding: 28, borderRadius: 28, alignItems: 'center' },
    iconCircle: {
        width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF',
        alignItems: 'center', justifyContent: 'center', marginBottom: 20,
        shadowOpacity: 0.05, shadowRadius: 10, elevation: 4,
    },
    progressTitle: { fontSize: 24, color: '#1A1A1A', marginBottom: 10, fontWeight: '600' },
    progressBody: {
        textAlign: 'center', fontSize: 13, lineHeight: 20,
        color: 'rgba(26, 26, 26, 0.5)', paddingHorizontal: 16, marginBottom: 28,
    },
    progressBarBg: { height: 10, width: '100%', backgroundColor: '#FFF', borderRadius: 5, marginBottom: 12 },
    progressBarFill: { height: '100%', backgroundColor: '#D4A373', borderRadius: 5 },
    progressMeta: { width: '100%', flexDirection: 'row', justifyContent: 'space-between' },
    goldMono: { fontSize: 10, fontWeight: '900', color: '#D4A373' },

    // CTA
    vaultBtn: {
        backgroundColor: '#1A1A1A', marginHorizontal: 24, paddingVertical: 20, borderRadius: 20,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
        shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10,
    },
    vaultBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
});