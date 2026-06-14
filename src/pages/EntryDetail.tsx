import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Share, 
  Edit2, 
  Trash2, 
  Sparkles, 
  LayoutGrid, 
  Book, 
  Calendar, 
  PenTool, 
  Settings,
  Quote,
  AlignLeft
} from 'lucide-react';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useEntries } from '@/hooks/useEntries';
import { useAuth } from '@/hooks/useAuth';

// --- Collapsed Sidebar (Reader Mode) ---
const MiniSidebar = () => {
  const { user } = useAuth();
  const avatarUrl = user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/notionists/svg?seed=${user?.email || 'User'}`;

  const menuItems = [
    { icon: <LayoutGrid size={20} />, label: 'Dashboard', path: '/home' },
    { icon: <Book size={20} />, label: 'Entries', path: '/entries', active: true },
    { icon: <Calendar size={20} />, label: 'Timeline', path: '/timeline' },
    { icon: <PenTool size={20} />, label: 'Legacy Book', path: '/legacy-book' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-20 py-6 hidden md:flex flex-col items-center justify-between border-r border-foreground/5 bg-background z-40 transition-all hover:w-64 group">
      <div>
        <div className="w-10 h-10 mb-12 rounded-full bg-stone-300 overflow-hidden border border-foreground/10 group-hover:border-human transition-colors mx-auto">
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
        </div>

        <nav className="space-y-4 w-full px-4">
          {menuItems.map((item) => (
            <Link 
              key={item.label}
              to={item.path}
              className={`w-full flex items-center justify-center group-hover:justify-start gap-4 p-3 rounded-lg transition-all duration-300 ${item.active ? 'bg-card shadow-sm text-human' : 'text-foreground/40 hover:bg-card/40 hover:text-foreground'}`}
            >
              <div className="shrink-0">{item.icon}</div>
              <span className={`text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-100 hidden group-hover:block`}>
                {item.label}
              </span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="w-full px-4">
        <Link 
          to="/settings"
          className="flex items-center justify-center group-hover:justify-start gap-4 p-3 text-foreground/40 hover:text-foreground transition-colors w-full"
        >
          <Settings size={20} />
          <span className="text-sm hidden group-hover:block whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-100">Settings</span>
        </Link>
      </div>
    </aside>
  );
};

// --- Reading Progress Bar ---
const ProgressBar = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const currentProgress = (window.scrollY / totalHeight) * 100;
      setProgress(currentProgress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-1 bg-transparent z-50">
      <div 
        className="h-full bg-human transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};

// --- Main Entry Page ---
const EntryDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { entries, getEntryById, getChapterById, deleteEntry } = useEntries();
  const [viewMode, setViewMode] = useState<'aurea' | 'original'>('aurea');
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const entry = getEntryById(id || '');
  const chapter = entry?.chapter_id ? getChapterById(entry.chapter_id) : null;

  // Find previous and next entries
  const currentIndex = entries.findIndex(e => e.id === id);
  const prevEntry = currentIndex > 0 ? entries[currentIndex - 1] : null;
  const nextEntry = currentIndex < entries.length - 1 ? entries[currentIndex + 1] : null;

  // Handle Text Selection
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().length > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setTooltipPos({
          x: rect.left + rect.width / 2,
          y: rect.top + window.scrollY
        });
        setShowTooltip(true);
      } else {
        setShowTooltip(false);
      }
    };

    document.addEventListener('mouseup', handleSelection);
    return () => document.removeEventListener('mouseup', handleSelection);
  }, []);

  const handleDelete = async () => {
    if (!entry) return;
    if (window.confirm('Are you sure you want to delete this entry?')) {
      await deleteEntry(entry.id);
      navigate('/entries');
    }
  };

  if (!entry) {
    return <FullPageLoader />;
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const paragraphs = entry.rewritten_content?.split('\n\n').filter(p => p.trim()) || [];

  return (
    <ProtectedVault>
    <div className="min-h-screen relative bg-background selection:bg-human selection:text-white">
      <div className="noise-overlay"></div>
      <ProgressBar />
      
      {/* Selection Tooltip */}
      <div 
        className={`quote-tooltip ${showTooltip ? 'visible' : ''} z-50 flex items-center gap-2`}
        style={{ left: tooltipPos.x, top: tooltipPos.y }}
      >
        <Quote size={12} /> Save Quote
      </div>

      <MiniSidebar />

      {/* Navigation Arrows (Fixed Center) */}
      {prevEntry && (
        <button 
          onClick={() => navigate(`/entry/${prevEntry.id}`)}
          className="fixed left-4 md:left-24 top-1/2 -translate-y-1/2 p-4 text-foreground/20 hover:text-foreground transition-colors group hidden lg:block"
        >
          <ChevronLeft size={32} />
          <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-card px-2 py-1 rounded shadow-sm">Previous Entry</span>
        </button>
      )}
      {nextEntry && (
        <button 
          onClick={() => navigate(`/entry/${nextEntry.id}`)}
          className="fixed right-4 md:right-8 top-1/2 -translate-y-1/2 p-4 text-foreground/20 hover:text-foreground transition-colors group hidden lg:block"
        >
          <ChevronRight size={32} />
          <span className="absolute right-full mr-2 top-1/2 -translate-y-1/2 font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-card px-2 py-1 rounded shadow-sm">Next Entry</span>
        </button>
      )}

      <main className="md:pl-24 lg:pl-28 min-h-screen relative z-10">
        
        {/* Sticky Nav */}
        <div className="sticky top-0 z-40 px-6 py-6 md:px-12 flex justify-between items-start bg-gradient-to-b from-background via-background/80 to-transparent">
          <button 
            onClick={() => navigate('/entries')}
            className="flex items-center gap-2 text-foreground/40 hover:text-foreground transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-mono text-sm hidden md:inline">Library</span>
          </button>
        </div>

        {/* Content Container */}
        <article className="max-w-[720px] mx-auto px-6 pb-32">
          
          {/* Header Block */}
          <header className="text-center mb-16 pt-8">
            <div className="font-mono text-xs text-foreground/40 uppercase tracking-widest mb-4 animate-entry-title">
              {formatDate(entry.created_at)}
            </div>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground font-bold leading-tight mb-8 animate-entry-title">
              {entry.title || 'Untitled Entry'}
            </h1>
            
            <div className="flex items-center justify-center gap-4 flex-wrap animate-entry-meta">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-foreground/5 text-xs font-mono text-foreground/60 shadow-sm">
                <span>{entry.mood_emoji || '📝'}</span> {entry.mood_label || 'Neutral'}
              </span>
              {chapter && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-transparent border border-foreground/10 text-xs font-mono text-foreground/40">
                  <Book size={12} /> {chapter.chapter_name}
                </span>
              )}
              <span className="font-mono text-xs text-foreground/30">{formatTime(entry.created_at)}</span>
            </div>

            {/* Tags */}
            {entry.tags && entry.tags.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                {entry.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-background rounded-full font-mono text-xs text-foreground/50">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* View Toggle */}
          <div className="flex justify-end mb-6 animate-entry-body">
            <div className="bg-foreground/5 p-1 rounded-lg flex gap-1">
              <button 
                onClick={() => setViewMode('aurea')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${viewMode === 'aurea' ? 'bg-card text-foreground shadow-sm' : 'text-foreground/40 hover:text-foreground'}`}
              >
                <Sparkles size={12} className={viewMode === 'aurea' ? 'text-ai' : ''} />
                Aurea
              </button>
              <button 
                onClick={() => setViewMode('original')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-2 ${viewMode === 'original' ? 'bg-card text-foreground shadow-sm' : 'text-foreground/40 hover:text-foreground'}`}
              >
                <AlignLeft size={12} />
                Original
              </button>
            </div>
          </div>

          {/* The Content */}
          <div className="animate-entry-body min-h-[400px]">
            {viewMode === 'aurea' ? (
              <div className="prose prose-lg prose-stone max-w-none">
                {paragraphs.length > 0 ? (
                  <>
                    <p className="drop-cap font-serif text-xl md:text-2xl leading-relaxed text-foreground font-light">
                      {paragraphs[0]}
                    </p>
                    {paragraphs.slice(1).map((para, i) => (
                      <p key={i} className="font-serif text-xl md:text-2xl leading-relaxed text-foreground font-light mt-6">
                        {para}
                      </p>
                    ))}
                  </>
                ) : (
                  <p className="font-serif text-xl md:text-2xl leading-relaxed text-foreground font-light">
                    {entry.rewritten_content || entry.raw_content}
                  </p>
                )}
              </div>
            ) : (
              <div className="bg-card p-8 rounded-xl border border-foreground/10 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                <p className="font-mono text-base md:text-lg leading-loose text-foreground/80 whitespace-pre-wrap">
                  {entry.raw_content}
                </p>
              </div>
            )}
          </div>

          {/* Footer & Insights */}
          <footer className="mt-16 pt-8 border-t border-foreground/10 animate-entry-footer">
            
            {/* AI Insight Card */}
            {entry.auri_insight && (
              <div className="bg-muted rounded-xl p-6 mb-12 flex gap-4 items-start">
                <div className="bg-card p-2 rounded-full shadow-sm">
                  <Sparkles size={18} className="text-ai" />
                </div>
                <div>
                  <span className="font-mono text-[10px] text-ai uppercase tracking-widest block mb-2 font-bold">Auri's Insight</span>
                  <p className="font-serif text-lg text-foreground italic leading-relaxed">
                    "{entry.auri_insight}"
                  </p>
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex justify-between items-center">
              <div className="flex gap-4">
                 <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-foreground/10 text-foreground/60 hover:text-foreground hover:bg-card transition-colors text-sm">
                   <Share size={16} /> <span className="hidden sm:inline">Share PDF</span>
                 </button>
                 <button className="flex items-center gap-2 px-4 py-2 rounded-full border border-foreground/10 text-foreground/60 hover:text-foreground hover:bg-card transition-colors text-sm">
                   <Edit2 size={16} /> <span className="hidden sm:inline">Edit Entry</span>
                 </button>
              </div>
              
              <button 
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors text-sm"
              >
                <Trash2 size={16} /> <span className="hidden sm:inline">Delete</span>
              </button>
            </div>

          </footer>

        </article>
      </main>
      <MobileNavigation />
    </div>
    </ProtectedVault>
  );
};

export default EntryDetail;
