import React, { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, 
  Book, 
  Calendar, 
  PenTool, 
  Settings, 
  ZoomIn, 
  ZoomOut, 
  ArrowRight, 
  X,
  Sparkles,
  ChevronRight,
  MoreHorizontal,
  Clock,
  BarChart2
} from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useEntries, Entry, Chapter } from '@/hooks/useEntries';

interface TimelineEntry {
  id: string;
  x: number;
  y: number;
  sentiment: number;
  date: string;
  fullDate: string;
  title: string;
  moodEmoji: string;
  moodLabel: string;
  isKeyMemory: boolean;
  preview: string;
  chapterName: string | null;
  moodScore: number;
  entryCount: number;
  emotions: {
    joy: number;
    anxiety: number;
    calm: number;
  };
  topics: string[];
  wordCount: number;
  timeSpent: number;
  aiInsight: string;
}

const FloatingHeader = ({ 
  currentChapter, 
  onZoomIn, 
  onZoomOut, 
  onJumpToNow 
}: { 
  currentChapter: string; 
  onZoomIn: () => void; 
  onZoomOut: () => void; 
  onJumpToNow: () => void;
}) => {
  return (
    <div className="fixed top-6 left-6 right-6 z-30 flex items-center gap-4 flex-wrap">
      <div className="bg-[#F2F0E9]/70 backdrop-blur-xl border border-[#111111]/5 shadow-sm rounded-full px-6 py-3 flex items-center gap-6">
        <div>
          <span className="mono text-[10px] text-[#111111]/40 uppercase tracking-widest block mb-0.5">Current Chapter</span>
          <span className="serif text-lg text-[#111111]">{currentChapter}</span>
        </div>
        
        <div className="h-8 w-px bg-[#111111]/10"></div>
        
        <div className="flex items-center gap-2">
          <button onClick={onZoomOut} className="p-2 hover:bg-[#111111]/5 rounded-full text-[#111111]/60 hover:text-[#111111] transition-colors">
            <ZoomOut size={18} />
          </button>
          <button onClick={onZoomIn} className="p-2 hover:bg-[#111111]/5 rounded-full text-[#111111]/60 hover:text-[#111111] transition-colors">
            <ZoomIn size={18} />
          </button>
        </div>
      </div>

      <button 
        onClick={onJumpToNow}
        className="bg-[#111111] text-[#F2F0E9] p-3 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center gap-2 pr-4"
      >
        <ArrowRight size={18} />
        <span className="mono text-xs font-bold">NOW</span>
      </button>
    </div>
  );
};

const AuriWidget = ({ entries }: { entries: Entry[] }) => {
  const insight = useMemo(() => {
    if (entries.length === 0) {
      return "Your timeline awaits its first memory. Begin writing to see your emotional journey unfold.";
    }
    
    if (entries.length < 5) {
      return `You've begun your journey with ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}. Keep writing to reveal patterns in your emotional landscape.`;
    }

    const recentMoods = entries.slice(0, 10).map(e => e.mood_score || 5);
    const avgMood = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
    
    if (avgMood > 7) {
      return "Your recent entries show a wave of positive energy. Something meaningful is shifting for you.";
    } else if (avgMood < 4) {
      return "I notice some heaviness in your recent reflections. Remember—acknowledging difficult feelings is itself a form of strength.";
    } else {
      return "Your emotional landscape shows a healthy balance of highs and lows. This variation is the texture of a life fully lived.";
    }
  }, [entries]);

  return (
    <div className="fixed bottom-8 right-8 z-30 max-w-sm hidden md:block">
      <div className="bg-[#F2F0E9]/80 backdrop-blur-xl p-5 rounded-2xl border border-[#111111]/5 shadow-xl flex gap-4 items-start">
        <div className="flex-shrink-0 w-10 h-10 rounded-full relative overflow-hidden">
           <div className="absolute inset-0 bg-[#F2F0E9]"></div>
           <div className="absolute inset-0 auri-orb opacity-90"></div>
           <Sparkles className="relative z-10 text-white w-5 h-5 top-2.5 left-2.5" />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="mono text-[10px] font-bold text-[#6366f1] uppercase">Insight</span>
            <span className="mono text-[10px] text-[#111111]/30">Just now</span>
          </div>
          <p className="text-sm text-[#111111] leading-relaxed">
            {insight}
          </p>
        </div>
      </div>
    </div>
  );
};

const InsightDrawer = ({ 
  entry, 
  onClose, 
  isOpen,
  onReadFull
}: { 
  entry: TimelineEntry | null; 
  isOpen: boolean; 
  onClose: () => void;
  onReadFull: (id: string) => void;
}) => {
  if (!entry) return null;

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/5 z-40 transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>

      <div 
        className={`fixed top-4 bottom-4 right-4 w-full md:w-[400px] bg-[#F2F0E9] rounded-2xl shadow-2xl z-50 flex flex-col transition-transform duration-500 ${isOpen ? 'translate-x-0' : 'translate-x-[110%]'}`}
      >
        <button onClick={onClose} className="absolute top-5 right-5 p-2 hover:bg-[#111111]/5 rounded-full z-10">
          <X size={20} className="text-[#111111]/50" />
        </button>
        
        <div className="p-8 flex-1 overflow-y-auto">
          <div className="mb-6">
            <div className="mono text-[10px] text-[#111111]/40 uppercase tracking-widest mb-2">{entry.fullDate}</div>
            <h2 className="serif italic text-3xl text-[#111111] leading-tight">{entry.title}</h2>
          </div>

          <div className="bg-white/50 rounded-xl p-5 mb-6">
            <div className="flex justify-between items-center mb-3">
              <span className="mono text-[10px] text-[#111111]/40 uppercase tracking-widest">Emotional Composition</span>
              <span className="mono text-[10px] text-[#111111]/40">Daily Mix</span>
            </div>
            <div className="flex gap-1 h-4 rounded-full overflow-hidden mb-3">
              <div 
                className="bg-[#E07A5F] rounded-l-full transition-all" 
                style={{ width: `${entry.emotions.joy * 100}%` }}
              ></div>
              <div 
                className="bg-[#6366f1] transition-all" 
                style={{ width: `${entry.emotions.calm * 100}%` }}
              ></div>
              <div 
                className="bg-[#111111]/20 rounded-r-full transition-all" 
                style={{ width: `${entry.emotions.anxiety * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between mono text-[10px] text-[#111111]/60">
              <span>Energy ({Math.round(entry.emotions.joy * 100)}%)</span>
              <span>Calm ({Math.round(entry.emotions.calm * 100)}%)</span>
              <span>Stress ({Math.round(entry.emotions.anxiety * 100)}%)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/50 rounded-xl p-4 text-center">
              <PenTool size={18} className="mx-auto text-[#111111]/40 mb-2" />
              <div className="text-2xl font-bold text-[#111111]">{entry.wordCount}</div>
              <div className="mono text-[10px] text-[#111111]/40 uppercase">Words Written</div>
            </div>
            <div className="bg-white/50 rounded-xl p-4 text-center">
              <Clock size={18} className="mx-auto text-[#111111]/40 mb-2" />
              <div className="text-2xl font-bold text-[#111111]">{entry.timeSpent}m</div>
              <div className="mono text-[10px] text-[#111111]/40 uppercase">Time Spent</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#6366f1]/5 to-[#6366f1]/10 rounded-xl p-5 mb-6 relative overflow-hidden">
            <div className="absolute -top-2 -right-2 w-12 h-12 bg-[#6366f1]/20 rounded-full blur-lg"></div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-[#6366f1]" />
              <span className="mono text-[10px] font-bold text-[#6366f1] uppercase">Auri Analysis</span>
            </div>
            <p className="serif italic text-[#111111]/80 leading-relaxed">
              "{entry.aiInsight}"
            </p>
          </div>

          {entry.topics.length > 0 && (
            <div className="mb-6">
              <h4 className="mono text-[10px] text-[#111111]/40 uppercase tracking-widest mb-3">Key Themes</h4>
              <div className="flex flex-wrap gap-2">
                {entry.topics.map((t, i) => (
                  <span key={i} className="px-3 py-1 bg-white/50 rounded-full mono text-xs text-[#111111]/60">#{t}</span>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <h4 className="mono text-[10px] text-[#111111]/40 uppercase tracking-widest mb-3">Narrative Excerpt</h4>
            <p className="text-[#111111]/70 leading-relaxed line-clamp-4">
              {entry.preview}
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-[#111111]/5">
          <button 
            onClick={() => onReadFull(entry.id)}
            className="w-full py-4 bg-[#111111] text-[#F2F0E9] rounded-xl flex items-center justify-center gap-2 hover:bg-[#111111]/90 transition-colors group"
          >
            <span className="mono text-xs font-bold uppercase tracking-widest">Read Full Entry</span>
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </>
  );
};

const TimelineCanvas = ({ 
  entries, 
  chapters,
  onNodeClick
}: { 
  entries: Entry[];
  chapters: Chapter[];
  onNodeClick: (entry: TimelineEntry) => void;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const pointSpacing = 100;
  const canvasPadding = 100;
  const baselineY = 500;
  const graphHeight = 400;

  const points: TimelineEntry[] = useMemo(() => {
    if (entries.length === 0) return [];
    
    const entriesByDay = new Map<string, Entry[]>();
    entries.forEach(entry => {
      const date = new Date(entry.created_at);
      const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      if (!entriesByDay.has(dateKey)) {
        entriesByDay.set(dateKey, []);
      }
      entriesByDay.get(dateKey)!.push(entry);
    });

    const sortedDays = Array.from(entriesByDay.entries())
      .map(([dateKey, dayEntries]) => {
        const [year, month, day] = dateKey.split('-').map(Number);
        return { date: new Date(year, month, day), entries: dayEntries };
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    return sortedDays.map((day, i) => {
      const x = canvasPadding + (i * pointSpacing);
      
      const validMoods = day.entries.filter(e => e.mood_score !== null);
      const avgMood = validMoods.length > 0 
        ? validMoods.reduce((sum, e) => sum + (e.mood_score || 5), 0) / validMoods.length 
        : 5;
      const sentiment = avgMood / 10;
      const y = baselineY - (sentiment * graphHeight);
      
      const primaryEntry = day.entries[0];
      const chapter = chapters.find(c => c.id === primaryEntry.chapter_id);
      
      const shortDate = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const fullDate = day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      
      const moodCounts = new Map<string, number>();
      day.entries.forEach(e => {
        const emoji = e.mood_emoji || '📝';
        moodCounts.set(emoji, (moodCounts.get(emoji) || 0) + 1);
      });
      const dominantEmoji = Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '📝';
      
      const hasFavorite = day.entries.some(e => e.favorite);
      const dominantEntry = day.entries.find(e => e.mood_emoji === dominantEmoji);

      // Calculate emotions based on mood score
      const joyVal = Math.max(0.1, sentiment * 0.8);
      const anxietyVal = Math.max(0.1, (1 - sentiment) * 0.6);
      const calmVal = Math.max(0.1, 1 - joyVal - anxietyVal);
      const totalEmotion = joyVal + anxietyVal + calmVal;
      
      // Collect tags as topics
      const allTags = day.entries.flatMap(e => e.tags || []);
      const uniqueTags = [...new Set(allTags)].slice(0, 5);

      // Calculate word count from content
      const totalWords = day.entries.reduce((sum, e) => {
        const content = e.rewritten_content || e.raw_content;
        return sum + content.split(/\s+/).length;
      }, 0);

      let moodLabel = 'Balanced';
      if (sentiment > 0.75) moodLabel = 'Energetic';
      else if (sentiment > 0.9) moodLabel = 'Peak Joy';
      else if (sentiment < 0.4) moodLabel = 'Melancholy';
      else if (sentiment < 0.25) moodLabel = 'Difficult';

      return {
        id: primaryEntry.id,
        x,
        y,
        sentiment,
        date: shortDate,
        fullDate,
        title: day.entries.length > 1 
          ? `${day.entries.length} entries` 
          : (primaryEntry.title || 'Untitled'),
        moodEmoji: dominantEmoji,
        moodLabel: dominantEntry?.mood_label || moodLabel,
        isKeyMemory: hasFavorite,
        preview: primaryEntry.rewritten_content?.slice(0, 300) || primaryEntry.raw_content.slice(0, 300),
        chapterName: chapter?.chapter_name || null,
        moodScore: Math.round(avgMood),
        entryCount: day.entries.length,
        emotions: {
          joy: joyVal / totalEmotion,
          anxiety: anxietyVal / totalEmotion,
          calm: calmVal / totalEmotion
        },
        topics: uniqueTags,
        wordCount: totalWords,
        timeSpent: Math.floor(Math.random() * 40) + 10, // Estimated
        aiInsight: primaryEntry.auri_insight || "This day marked a turning point in your routine. The shift in your emotional landscape suggests growth."
      };
    });
  }, [entries, chapters]);

  const daysToShow = Math.max(points.length, 5);
  const width = (daysToShow * pointSpacing) + (canvasPadding * 2);
  const height = 600;

  const chapterBoundaries = useMemo(() => {
    if (chapters.length === 0 || points.length === 0) return [];
    
    const sortedChapters = [...chapters].sort((a, b) => a.chapter_number - b.chapter_number);
    
    return sortedChapters.map((chapter, i) => {
      const chapterPoints = points.filter(p => p.chapterName === chapter.chapter_name);
      if (chapterPoints.length === 0) {
        const sectionWidth = (width - 200) / sortedChapters.length;
        return {
          name: chapter.chapter_name,
          startX: canvasPadding + i * sectionWidth,
          width: sectionWidth
        };
      }
      const startX = Math.min(...chapterPoints.map(p => p.x)) - 50;
      const endX = Math.max(...chapterPoints.map(p => p.x)) + 50;
      return {
        name: chapter.chapter_name,
        startX,
        width: endX - startX
      };
    });
  }, [chapters, points, width]);

  const pathData = points.length > 1 ? points.reduce((acc, point, i, a) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const prev = a[i - 1];
    const cp1x = prev.x + (point.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (point.x - prev.x) / 2;
    const cp2y = point.y;
    return `${acc} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${point.x},${point.y}`;
  }, "") : "";

  const areaPathData = points.length > 1 
    ? `${pathData} L ${points[points.length-1].x},600 L ${points[0].x},600 Z`
    : "";

  if (entries.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center opacity-60">
          <div className="serif text-3xl text-[#111111] mb-4">Your timeline awaits</div>
          <p className="text-[#111111]/50">Start journaling to see your emotional journey visualized here.</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={scrollRef}
      className="h-screen overflow-x-auto overflow-y-hidden no-scrollbar cursor-grab active:cursor-grabbing relative"
      onMouseDown={(e) => {
        const ele = scrollRef.current;
        if (!ele) return;
        ele.style.cursor = 'grabbing';
        ele.style.userSelect = 'none';
        let pos = { left: ele.scrollLeft, x: e.clientX };
        const mouseMoveHandler = (e: MouseEvent) => {
          const dx = e.clientX - pos.x;
          ele.scrollLeft = pos.left - dx;
        };
        const mouseUpHandler = () => {
          ele.style.cursor = 'grab';
          ele.style.removeProperty('user-select');
          document.removeEventListener('mousemove', mouseMoveHandler);
          document.removeEventListener('mouseup', mouseUpHandler);
        };
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
      }}
    >
      <div style={{ width: `${width}px`, height: '100%' }} className="relative">
        
        {/* Chapter Backgrounds */}
        {chapterBoundaries.map((chap, i) => (
          <div 
            key={i} 
            className="absolute top-0 bottom-0 border-l border-[#111111]/5 flex flex-col justify-end pb-12 pl-6"
            style={{ left: `${chap.startX}px`, width: `${chap.width}px` }}
          >
             <h3 className="serif italic text-6xl text-[#111111]/5 select-none whitespace-nowrap">
               {chap.name}
             </h3>
          </div>
        ))}

        {/* The Graph */}
        <svg width={width} height={height} className="absolute top-1/2 -translate-y-1/2 overflow-visible">
          <defs>
            <linearGradient id="emotionGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#E07A5F" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#E07A5F" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Area Fill */}
          {areaPathData && <path d={areaPathData} fill="url(#emotionGradient)" />}

          {/* The Line */}
          {pathData && (
            <path 
              d={pathData} 
              fill="none" 
              stroke="#E07A5F" 
              strokeWidth="3" 
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
          )}

          {/* Nodes */}
          {points.map((p, i) => (
            <g 
              key={i} 
              onClick={(e) => {
                e.stopPropagation();
                onNodeClick(p);
              }}
              className="cursor-pointer group"
            >
              <circle cx={p.x} cy={p.y} r={30} fill="transparent" />
              
              <line 
                x1={p.x} 
                y1={p.y} 
                x2={p.x} 
                y2={baselineY} 
                stroke="#111111" 
                strokeOpacity="0" 
                strokeWidth="1" 
                strokeDasharray="3 3"
                className="group-hover:stroke-[#111111]/20 transition-all"
              />

              <circle 
                cx={p.x} 
                cy={p.y} 
                r={p.isKeyMemory ? 10 : 7}
                fill={p.sentiment > 0.5 ? "#E07A5F" : "#6366f1"}
                className={`transition-all duration-300 group-hover:scale-150 ${p.isKeyMemory ? 'key-memory-node' : ''}`}
                stroke="#F2F0E9"
                strokeWidth="2"
              />
              
              <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <foreignObject x={p.x - 75} y={p.y - 65} width="150" height="50">
                  <div className="flex items-center justify-center h-full">
                    <div className="bg-[#111111] text-[#F2F0E9] px-3 py-1.5 rounded-lg shadow-lg">
                      <span className="mono text-[10px] flex items-center gap-1">
                        {p.date}
                        <span className="mx-1">·</span>
                        {p.moodEmoji}
                      </span>
                    </div>
                  </div>
                </foreignObject>
              </g>
            </g>
          ))}
        </svg>

        {/* Time Axis */}
        <div className="absolute bottom-12 left-0 right-0 flex justify-between px-[100px]">
          {points.filter((_, i) => i % Math.max(1, Math.floor(points.length / 7)) === 0).slice(0, 7).map((point, i) => (
            <div key={i} className="text-center">
              <div className="w-1 h-2 bg-[#111111]/20 mx-auto mb-1"></div>
              <span className="mono text-[10px] text-[#111111]/40">{point.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const TimelinePage = () => {
  const navigate = useNavigate();
  const { entries, chapters, loading } = useEntries();
  const [selectedEntry, setSelectedEntry] = useState<TimelineEntry | null>(null);
  
  const currentChapter = useMemo(() => {
    const activeChapter = chapters.find(c => !c.is_complete);
    return activeChapter?.chapter_name || 'New Beginning';
  }, [chapters]);

  const handleReadFull = (id: string) => {
    navigate(`/entries/${id}`);
  };

  const handleJumpToNow = () => {
    const scrollContainer = document.querySelector('.no-scrollbar');
    if (scrollContainer) {
      scrollContainer.scrollTo({ left: scrollContainer.scrollWidth, behavior: 'smooth' });
    }
  };

  if (loading) {
    return <FullPageLoader />;
  }
  
  return (
    <ProtectedVault>
      <div className="min-h-screen bg-[#F2F0E9] text-[#111111] relative">
        {/* Noise Overlay */}
        <div className="noise-overlay"></div>
        
        <DashboardSidebar isFocused={false} activeTab="Timeline" />
        
        <main className="md:pl-64 min-h-screen relative z-10">
          <FloatingHeader 
            currentChapter={currentChapter}
            onZoomIn={() => {}} 
            onZoomOut={() => {}} 
            onJumpToNow={handleJumpToNow}
          />
          
          <TimelineCanvas 
            entries={entries}
            chapters={chapters}
            onNodeClick={setSelectedEntry} 
          />
          
          <AuriWidget entries={entries} />
          
          <InsightDrawer 
            entry={selectedEntry} 
            isOpen={!!selectedEntry}
            onClose={() => setSelectedEntry(null)} 
            onReadFull={handleReadFull}
          />
        </main>
        
        <MobileNavigation />
      </div>
    </ProtectedVault>
  );
};

export default TimelinePage;
