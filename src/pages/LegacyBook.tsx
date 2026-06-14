import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Download,
  Lock,
  ShoppingBag,
  Sparkles,
  Check,
  Printer,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useEntries, Chapter } from '@/hooks/useEntries';
import { useAuth } from '@/hooks/useAuth';

// --- 3D Book Component ---
const BookPreview = ({ color, title, author }: { color: string; title: string; author: string }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!wrapperRef.current) return;
    const parent = wrapperRef.current.parentElement;
    if (!parent) return;
    const { left, top, width, height } = parent.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / 25;
    const y = -(e.clientY - top - height / 2) / 25;
    
    wrapperRef.current.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
  };

  const handleMouseLeave = () => {
    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `rotateY(-15deg) rotateX(10deg)`;
    }
  };

  useEffect(() => {
    if (wrapperRef.current) {
      wrapperRef.current.style.transform = `rotateY(-15deg) rotateX(10deg)`;
    }
  }, []);

  return (
    <div 
      className="book-scene bg-card/40 rounded-3xl" 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={wrapperRef} 
        className="book-wrapper"
        style={{ '--book-color': color } as React.CSSProperties}
      >
        <div className="cover-front">
          <div className="border-2 border-white/20 w-full h-full absolute top-0 left-0 rounded-[inherit] pointer-events-none"></div>
          <div className="flex-1 flex flex-col justify-center">
            <h1 className="font-serif text-4xl md:text-5xl gold-foil mb-4 leading-tight">{title}</h1>
            <div className="w-8 h-1 bg-[#D4A373] mx-auto opacity-70 mb-4"></div>
            <p className="font-mono text-xs text-white/60 tracking-[0.2em] uppercase">Volume I</p>
          </div>
          <div className="mt-auto">
            <p className="font-serif text-white/80 italic text-lg">{author}</p>
          </div>
        </div>
        <div className="book-spine flex items-center justify-center">
          <span className="font-mono text-[10px] text-white/60 -rotate-90 tracking-widest whitespace-nowrap">{new Date().getFullYear()} EDITION</span>
        </div>
        <div className="book-back"></div>
        <div className="book-pages"></div>
      </div>
      
      <div className="absolute bottom-8 text-foreground/20 font-mono text-[10px] uppercase tracking-widest animate-pulse">
        Drag to Rotate
      </div>
    </div>
  );
};

// --- Right Panel: The Tools ---
const ToolsPanel = ({ 
  progress, 
  color, 
  setColor, 
  title, 
  setTitle,
  completedChapters,
  canClaimBook
}: { 
  progress: number; 
  color: string; 
  setColor: (c: string) => void; 
  title: string; 
  setTitle: (t: string) => void;
  completedChapters: number;
  canClaimBook: boolean;
}) => {
  const navigate = useNavigate();
  const colors = [
    { name: 'Midnight', hex: '#1e293b' },
    { name: 'Terracotta', hex: '#E07A5F' },
    { name: 'Sage', hex: '#84a98c' },
    { name: 'Charcoal', hex: '#1A1A1A' },
  ];

  const entriesUntilUnlock = Math.max(0, 365 - progress);
  const chaptersUntilUnlock = Math.max(0, 10 - completedChapters);

  const radius = 50;
  const stroke = 6;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 365) * circumference;

  return (
    <div className="bg-card/80 backdrop-blur-xl border-l border-foreground/5 h-full p-8 flex flex-col overflow-y-auto">
      <h2 className="font-serif text-3xl mb-8 text-foreground">Legacy Studio</h2>

      {/* Module A: Progress */}
      <div className="mb-10 pb-10 border-b border-foreground/5">
        <div className="flex items-center gap-6 mb-4">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg height={radius * 2} width={radius * 2}>
              <circle
                stroke="currentColor"
                className="text-foreground/10"
                strokeWidth={stroke}
                fill="transparent"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                className="progress-ring__circle"
                stroke="#D4A373"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                fill="transparent"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-serif text-xl font-bold">{progress}</span>
              <span className="font-mono text-[8px] text-foreground/40 uppercase">Entries</span>
            </div>
          </div>
          <div>
            <h3 className="font-serif text-lg mb-1">Your Journey</h3>
            {canClaimBook ? (
              <p className="text-sm text-human font-medium mb-2">Your book is ready to print!</p>
            ) : (
              <p className="text-sm text-foreground/60 mb-2">
                {entriesUntilUnlock} entries or {chaptersUntilUnlock} chapters until print unlock.
              </p>
            )}
            {!canClaimBook && (
              <button 
                onClick={() => navigate('/home')}
                className="text-xs text-human font-bold hover:underline flex items-center gap-1"
              >
                <Sparkles size={12} /> Write More
              </button>
            )}
          </div>
        </div>
        
        {/* Chapter Progress */}
        <div className="mt-4 p-4 bg-background rounded-xl">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest">Chapter Progress</span>
            <span className="font-mono text-xs text-foreground">{completedChapters}/10</span>
          </div>
          <div className="h-2 bg-foreground/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#D4A373] rounded-full transition-all duration-500"
              style={{ width: `${(completedChapters / 10) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Module B: Customization */}
      <div className="mb-10 pb-10 border-b border-foreground/5 space-y-6">
        <div>
          <label className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest block mb-3">Cover Material</label>
          <div className="flex gap-4">
            {colors.map((c) => (
              <button 
                key={c.name}
                onClick={() => setColor(c.hex)}
                className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 relative ${color === c.hex ? 'border-foreground ring-2 ring-foreground/10' : 'border-transparent'}`}
                style={{ backgroundColor: c.hex }}
              >
                {color === c.hex && <Check size={14} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest block mb-3">Book Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-background border border-foreground/10 rounded-lg px-4 py-3 font-serif text-lg focus:outline-none focus:border-human"
          />
        </div>
      </div>

      {/* Module C: Export */}
      <div className="mt-auto space-y-3">
        {canClaimBook ? (
          <button className="w-full py-4 bg-[#D4A373] text-white rounded-xl shadow-lg hover:bg-[#c49261] transition-colors flex items-center justify-center gap-2">
            <ShoppingBag size={18} />
            <span className="font-mono text-xs font-bold uppercase tracking-widest">Order Copy ($35)</span>
          </button>
        ) : (
          <button className="w-full py-4 bg-background text-foreground/40 rounded-xl cursor-not-allowed flex items-center justify-center gap-2 border border-foreground/5">
            <Lock size={16} />
            <span className="font-mono text-xs font-bold uppercase tracking-widest">Unlock Print</span>
          </button>
        )}
        
        <button className="w-full py-4 bg-transparent border border-foreground/20 text-foreground rounded-xl hover:bg-background transition-colors flex items-center justify-center gap-2 group">
          <Download size={18} className="group-hover:translate-y-1 transition-transform" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest">Download PDF ($4.99)</span>
        </button>
        <p className="text-center text-[10px] text-foreground/40">Included free with Legacy Plan</p>
      </div>
    </div>
  );
};

// --- Bottom Drawer: Table of Contents ---
const ChaptersDrawer = ({ 
  isOpen, 
  toggle, 
  chapters,
  currentChapterEntries 
}: { 
  isOpen: boolean; 
  toggle: () => void;
  chapters: Chapter[];
  currentChapterEntries: number;
}) => {
  const formatDateRange = (chapter: Chapter) => {
    const start = new Date(chapter.start_date);
    const end = chapter.end_date ? new Date(chapter.end_date) : null;
    
    const startStr = start.toLocaleDateString('en-US', { month: 'short' });
    const endStr = end ? end.toLocaleDateString('en-US', { month: 'short' }) : 'Present';
    
    return `${startStr} - ${endStr}`;
  };

  return (
    <div 
      className={`fixed bottom-0 left-0 md:left-64 right-0 bg-card border-t border-foreground/10 rounded-t-3xl shadow-2xl transition-transform duration-500 z-30 ${isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-60px)]'}`}
    >
      {/* Handle */}
      <div 
        onClick={toggle}
        className="h-[60px] flex items-center justify-center cursor-pointer hover:bg-secondary rounded-t-3xl transition-colors group"
      >
        <div className="flex flex-col items-center gap-1">
          {isOpen ? <ChevronDown size={16} className="text-foreground/40" /> : <ChevronUp size={16} className="text-foreground/40 group-hover:-translate-y-1 transition-transform" />}
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-foreground/60">Table of Contents ({chapters.length} Chapters)</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 pb-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-h-[300px] overflow-y-auto">
        {chapters.map((chap, i) => (
          <div 
            key={chap.id} 
            className={`p-4 rounded-xl border bg-background group hover:border-human/30 transition-colors ${chap.is_complete ? 'border-foreground/5' : 'border-human/20'}`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest">Chapter {chap.chapter_number}</div>
              {chap.is_complete && <Check size={12} className="text-human" />}
            </div>
            <h4 className="font-serif text-xl mb-1">{chap.chapter_name}</h4>
            {chap.summary && (
              <p className="text-xs text-foreground/50 line-clamp-2 mb-2">{chap.summary}</p>
            )}
            <div className="flex justify-between text-xs text-foreground/50 mt-4">
              <span>{formatDateRange(chap)}</span>
              <span>{chap.entry_count} entries</span>
            </div>
          </div>
        ))}
        
        {/* Current Chapter (if there's one in progress) */}
        {chapters.some(c => !c.is_complete) === false && currentChapterEntries > 0 && (
          <div className="p-4 rounded-xl border border-dashed border-human/30 flex flex-col justify-center opacity-70">
            <div className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest mb-2">In Progress</div>
            <span className="font-serif text-lg">{currentChapterEntries}/10 entries</span>
          </div>
        )}
        
        {/* Empty Slot */}
        {chapters.length < 10 && (
          <div className="p-4 rounded-xl border border-dashed border-foreground/20 flex items-center justify-center opacity-50">
             <span className="font-mono text-xs text-foreground/40">
               {chapters.length === 0 ? 'Start writing to create chapters...' : 'More chapters generating...'}
             </span>
          </div>
        )}
      </div>
    </div>
  );
};

const LegacyBook = () => {
  const { user } = useAuth();
  const { entries, chapters, loading, totalEntries, completedChapters, canClaimBook } = useEntries();
  
  const [color, setColor] = useState('#E07A5F');
  const [title, setTitle] = useState("The Year of Change");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'My';
  const authorName = `${userName}'s Journal`;

  // Calculate current chapter entries (entries in the incomplete chapter)
  const currentChapter = chapters.find(c => !c.is_complete);
  const currentChapterEntries = currentChapter?.entry_count || 0;

  if (loading) {
    return <FullPageLoader />;
  }

  return (
    <ProtectedVault>
    <div className="min-h-screen relative bg-background overflow-hidden flex flex-col md:flex-row">
      <div className="noise-overlay"></div>
      
      <DashboardSidebar isFocused={false} activeTab="Legacy Book" />
      
      <main className="md:pl-64 flex-1 flex flex-col md:flex-row relative z-10 h-screen">
        
        {/* Left: 3D Stage */}
        <div className="flex-1 relative bg-background p-8 md:p-12 flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
             <div>
               <h1 className="font-serif text-4xl text-foreground">Legacy Studio</h1>
               <p className="text-foreground/60 mt-2">Craft your physical artifact.</p>
             </div>
             
             <div className="hidden md:flex items-center gap-2 bg-card px-3 py-1.5 rounded-full border border-foreground/5 shadow-sm">
                <Printer size={14} className="text-foreground/40" />
                <span className="font-mono text-[10px] uppercase text-foreground/60">Print Preview Mode</span>
             </div>
          </div>

          {/* 3D Model */}
          <div className="flex-1 flex items-center justify-center pb-20">
             <BookPreview color={color} title={title} author={authorName} />
          </div>
        </div>

        {/* Right: Tools Panel */}
        <div className="w-full md:w-[400px] h-full relative z-20">
          <ToolsPanel 
            progress={totalEntries} 
            color={color} 
            setColor={setColor} 
            title={title} 
            setTitle={setTitle}
            completedChapters={completedChapters}
            canClaimBook={canClaimBook}
          />
        </div>

        {/* Bottom Drawer */}
        <div className="absolute inset-x-0 bottom-0 z-30 pointer-events-none">
           <div className="pointer-events-auto">
             <ChaptersDrawer 
               isOpen={drawerOpen} 
               toggle={() => setDrawerOpen(!drawerOpen)}
               chapters={chapters}
               currentChapterEntries={currentChapterEntries}
             />
           </div>
        </div>

      </main>
      <MobileNavigation />
    </div>
    </ProtectedVault>
  );
};

export default LegacyBook;
