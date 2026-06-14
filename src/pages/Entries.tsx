import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Book, Search, Heart } from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useEntries } from '@/hooks/useEntries';

const StickyHeader = ({ 
  searchQuery, 
  onSearchChange, 
  activeFilter, 
  onFilterChange,
  years 
}: {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  years: string[];
}) => {
  const filters = ['All', 'Favorites', 'Moods', 'Chapters', ...years];

  return (
    <div className="sticky top-0 z-30 pt-4 pb-4 md:pt-6 md:pb-6 px-4 md:px-12 -mx-4 md:-mx-12 bg-background/80 backdrop-blur-xl border-b border-foreground/5 transition-all">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6 mb-4 md:mb-6">
          <h1 className="font-serif text-2xl md:text-4xl text-foreground">Your Story</h1>
          
          {/* Smart Search */}
          <div className="relative w-full md:w-96 group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search size={16} className="text-foreground/30 group-focus-within:text-human transition-colors" />
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search memories..."
              className="w-full pl-11 pr-4 py-2.5 md:py-3 rounded-full bg-card border border-foreground/5 focus:border-human/30 focus:ring-4 focus:ring-human/5 outline-none transition-all placeholder:text-foreground/30 text-sm font-mono shadow-sm"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 no-scrollbar mask-gradient">
          {filters.map(filter => (
            <button 
              key={filter}
              onClick={() => onFilterChange(filter)}
              className={`
                px-3 md:px-5 py-1.5 rounded-full text-[10px] md:text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all border
                ${activeFilter === filter 
                  ? 'bg-foreground text-background border-foreground' 
                  : 'bg-transparent text-foreground/50 border-foreground/10 hover:border-foreground/30 hover:text-foreground'
                }
              `}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface EntryCardProps {
  entry: {
    id: string;
    title: string | null;
    mood_emoji: string | null;
    mood_label: string | null;
    tags: string[];
    rewritten_content: string | null;
    favorite: boolean;
    created_at: string;
  };
  onToggleFavorite: (id: string) => void;
}

const EntryCard = ({ entry, onToggleFavorite }: EntryCardProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const preview = entry.rewritten_content?.slice(0, 200) || '';

  return (
    <Link to={`/entry/${entry.id}`} className="masonry-item entry-card group relative bg-card p-4 md:p-8 rounded-2xl border border-foreground/5 cursor-pointer overflow-hidden block">
      {/* Paper Texture Overlay for Card */}
      <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]"></div>
      
      {/* Header */}
      <div className="relative flex justify-between items-start mb-3 md:mb-4 opacity-60">
        <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest">{formatDate(entry.created_at)}</span>
        <div className="flex items-center gap-2" title={entry.mood_label || 'Neutral'}>
          <span className="text-base md:text-lg grayscale group-hover:grayscale-0 transition-all">{entry.mood_emoji || '📝'}</span>
        </div>
      </div>

      {/* Content */}
      <div className="relative">
        <h3 className="font-serif font-bold text-xl md:text-3xl mb-2 md:mb-3 text-foreground leading-tight group-hover:text-human transition-colors">
          {entry.title || 'Untitled Entry'}
        </h3>
        <p className="font-serif text-base md:text-lg text-foreground/70 leading-relaxed line-clamp-3 mb-4 md:mb-6">
          {preview}...
        </p>
      </div>

      {/* Footer */}
      <div className="relative flex justify-between items-center mt-auto pt-3 md:pt-4 border-t border-foreground/5">
        <div className="flex gap-1.5 md:gap-2 flex-wrap">
          {entry.tags?.slice(0, 2).map(tag => (
            <span key={tag} className="px-1.5 md:px-2 py-0.5 md:py-1 bg-background rounded-md font-mono text-[9px] md:text-[10px] text-foreground/50 font-medium">
              #{tag}
            </span>
          ))}
        </div>
        
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(entry.id);
          }}
          className="text-foreground/20 hover:text-human transition-colors transform hover:scale-110"
        >
          <Heart size={18} className={entry.favorite ? "fill-human text-human" : ""} />
        </button>
      </div>
    </Link>
  );
};

const TimelineScrubber = ({ months }: { months: string[] }) => {
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 h-[60vh] hidden xl:flex flex-col items-center justify-between py-4 z-40">
      <div className="absolute right-[50%] w-px h-full bg-foreground/10"></div>
      
      {months.slice(0, 6).map((month) => (
        <div key={month} className="relative group cursor-pointer">
          <div className="w-2 h-2 rounded-full bg-foreground/10 group-hover:bg-human transition-colors ring-4 ring-background relative z-10"></div>
          <span className="absolute right-6 top-1/2 -translate-y-1/2 font-mono text-[10px] text-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-card px-2 py-1 rounded shadow-sm">
            {month}
          </span>
        </div>
      ))}
    </div>
  );
};

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-32 text-center opacity-60">
    <div className="w-32 h-32 mb-6 border-2 border-foreground/10 rounded-full flex items-center justify-center">
      <Book size={48} className="text-foreground/20" />
    </div>
    <h3 className="font-serif text-2xl text-foreground mb-2">This page is yet to be written.</h3>
    <p className="text-foreground/50 mb-6">Start journaling to see your memories here.</p>
    <Link to="/home" className="text-sm font-medium text-human hover:underline">Write Your First Entry</Link>
  </div>
);

const Entries = () => {
  const { entries, loading, toggleFavorite } = useEntries();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  // Get unique years from entries
  const years = useMemo(() => {
    const uniqueYears = new Set(entries.map(e => new Date(e.created_at).getFullYear().toString()));
    return Array.from(uniqueYears).sort((a, b) => parseInt(b) - parseInt(a));
  }, [entries]);

  // Get unique months for timeline scrubber
  const months = useMemo(() => {
    const uniqueMonths = new Set(entries.map(e => {
      const date = new Date(e.created_at);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }));
    return Array.from(uniqueMonths);
  }, [entries]);

  // Filter entries
  const filteredEntries = useMemo(() => {
    let result = entries;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(e => 
        e.title?.toLowerCase().includes(query) ||
        e.rewritten_content?.toLowerCase().includes(query) ||
        e.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (activeFilter === 'Favorites') {
      result = result.filter(e => e.favorite);
    } else if (years.includes(activeFilter)) {
      result = result.filter(e => new Date(e.created_at).getFullYear().toString() === activeFilter);
    }

    return result;
  }, [entries, searchQuery, activeFilter, years]);

  if (loading) {
    return <FullPageLoader />;
  }

  return (
    <ProtectedVault>
      <div className="min-h-screen relative bg-background">
        <div className="noise-overlay"></div>
        
        <DashboardSidebar isFocused={false} activeTab="Entries" />
        
        <main className="md:pl-64 min-h-screen relative z-10">
          <StickyHeader 
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            years={years}
          />
          
          <div className="px-4 md:px-12 py-6 md:py-8 max-w-7xl mx-auto min-h-[80vh] pb-24 md:pb-8">
            {filteredEntries.length > 0 ? (
              <div className="masonry-grid">
                {filteredEntries.map(entry => (
                  <EntryCard 
                    key={entry.id} 
                    entry={entry}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center opacity-60">
                <h3 className="font-serif text-2xl text-foreground mb-2">No matches found.</h3>
                <p className="text-foreground/50 mb-6">Try adjusting your search or filters.</p>
                <button 
                  onClick={() => { setSearchQuery(''); setActiveFilter('All'); }}
                  className="text-sm font-medium text-human hover:underline"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {months.length > 0 && <TimelineScrubber months={months} />}
        </main>
        <MobileNavigation />
      </div>
    </ProtectedVault>
  );
};

export default Entries;
