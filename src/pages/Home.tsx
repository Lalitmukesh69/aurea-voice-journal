import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, 
  Sparkles, 
  RefreshCw, 
  MessageSquare,
  Loader2,
  Pause,
  Square
} from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useAuth } from '@/hooks/useAuth';
import { useEntries } from '@/hooks/useEntries';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';

interface VoiceReactiveWaveformProps {
  isActive: boolean;
  audioLevels: number[];
}

const VoiceReactiveWaveform = ({ isActive, audioLevels }: VoiceReactiveWaveformProps) => {
  if (!isActive) return null;
  
  return (
    <div className="flex items-center justify-center gap-1 h-8 animate-fade-in">
      {audioLevels.map((height, i) => (
        <div 
          key={i} 
          className="waveform-bar transition-all duration-75" 
          style={{ 
            height: `${height}px`,
            animationDelay: `${i * 0.1}s`,
          }} 
        ></div>
      ))}
    </div>
  );
};

interface PromptData {
  prefix: string;
  highlight: string;
  suffix: string;
}

const DailyPrompt = ({ userName, onRefresh }: { userName: string; onRefresh: () => void }) => {
  const prompts: PromptData[] = [
    { prefix: 'What is one thing that made you ', highlight: 'smile', suffix: ` today, ${userName}?` },
    { prefix: "What's weighing on your ", highlight: 'mind', suffix: ` right now, ${userName}?` },
    { prefix: 'Describe a moment of ', highlight: 'peace', suffix: ' you experienced today.' },
    { prefix: 'What are you ', highlight: 'grateful', suffix: ' for in this moment?' },
    { prefix: 'What ', highlight: 'challenge', suffix: ' are you facing that you need to process?' },
  ];
  
  const [prompt, setPrompt] = useState<PromptData>(prompts[0]);

  const handleRefresh = () => {
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    setPrompt(randomPrompt);
    onRefresh();
  };

  return (
    <div className="mb-12 text-center relative group">
      <div className="font-mono text-xs text-foreground/40 mb-3 uppercase tracking-widest">Daily Prompt</div>
      <h2 className="font-serif text-3xl md:text-4xl text-foreground leading-tight max-w-2xl mx-auto">
        {prompt.prefix}
        <span className="text-human italic">{prompt.highlight}</span>
        {prompt.suffix}
      </h2>
      <button 
        onClick={handleRefresh}
        className="absolute top-0 right-0 md:right-[-40px] p-2 text-foreground/20 hover:text-foreground hover:rotate-180 transition-all duration-500 opacity-0 group-hover:opacity-100"
      >
        <RefreshCw size={16} />
      </button>
    </div>
  );
};

interface MainEditorProps {
  isFocused: boolean;
  setIsFocused: (v: boolean) => void;
  onSubmit: (text: string) => Promise<void>;
  isProcessing: boolean;
}

const MainEditor = ({ isFocused, setIsFocused, onSubmit, isProcessing }: MainEditorProps) => {
  const [text, setText] = useState('');
  
  const { 
    isRecording, 
    isPaused,
    isTranscribing,
    audioLevels,
    startRecording, 
    stopRecording,
    togglePause,
    cancelRecording 
  } = useVoiceRecording({
    onTranscription: (transcription) => {
      setText(prev => prev ? prev + ' ' + transcription : transcription);
    }
  });
  
  const handleRecordToggle = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      startRecording();
      setIsFocused(true);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (e.target.value.length > 0 && !isFocused) {
      setIsFocused(true);
    } else if (e.target.value.length === 0 && !isRecording) {
      setIsFocused(false);
    }
  };

  const handleSubmit = async () => {
    if (text.trim().length === 0 || isProcessing) return;
    await onSubmit(text);
    setText('');
    setIsFocused(false);
  };

  const isDisabled = isProcessing || isTranscribing;

  return (
    <div className="w-full max-w-2xl mx-auto relative">
      <div className="relative min-h-[300px] mb-8 group">
        <textarea
          value={text}
          onChange={handleTextChange}
          placeholder={isRecording ? (isPaused ? "Paused..." : "Listening...") : isTranscribing ? "Transcribing..." : "Share your thoughts, messy and unfiltered..."}
          className="w-full h-full min-h-[300px] bg-transparent resize-none outline-none border-none text-xl md:text-2xl font-light text-foreground placeholder-foreground/20 leading-relaxed font-serif"
          onFocus={() => setIsFocused(true)}
          onBlur={() => !isRecording && text.length === 0 && setIsFocused(false)}
          disabled={isDisabled}
        />
        
        {/* Recording Controls */}
        <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 transition-all duration-500 ${isRecording ? 'translate-y-12 scale-110' : 'translate-y-0'}`}>
          <div className="flex items-center gap-3">
            {/* Pause/Resume Button - Only visible when recording */}
            {isRecording && (
              <button 
                onClick={togglePause}
                className={`
                  w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300
                  bg-card text-foreground hover:scale-110 hover:shadow-xl border border-foreground/10
                `}
              >
                {isPaused ? (
                  <Mic size={20} className="text-human" />
                ) : (
                  <Pause size={20} />
                )}
              </button>
            )}

            {/* Main Mic/Stop Button */}
            <button 
              onClick={handleRecordToggle}
              disabled={isDisabled}
              className={`
                w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-300
                ${isRecording ? 'bg-human text-white ring-4 ring-human/20' : 'bg-card text-foreground hover:scale-110 hover:shadow-xl'}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {isTranscribing ? (
                <Loader2 size={24} className="animate-spin" />
              ) : isRecording ? (
                <Square size={20} className="fill-current" />
              ) : (
                <Mic size={24} />
              )}
            </button>
          </div>
          
          {/* Voice-Reactive Waveform */}
          <div className={`absolute left-1/2 -translate-x-1/2 top-[-40px] transition-opacity duration-300 ${isRecording && !isPaused ? 'opacity-100' : 'opacity-0'}`}>
            <VoiceReactiveWaveform isActive={isRecording && !isPaused} audioLevels={audioLevels} />
          </div>

          {/* Paused indicator */}
          {isRecording && isPaused && (
            <div className="absolute left-1/2 -translate-x-1/2 top-[-40px] text-foreground/50 font-mono text-xs uppercase tracking-widest">
              Paused
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className={`flex justify-center transition-all duration-500 ${text.length > 0 || isRecording ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <button 
          onClick={handleSubmit}
          disabled={isProcessing || text.trim().length === 0 || isRecording}
          className="flex items-center gap-2 bg-ai text-white px-6 py-3 rounded-full hover:bg-ai/90 shadow-lg shadow-ai/30 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span className="font-medium">Transforming...</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span className="font-medium">Rewrite with Aurea</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface RecentEntryCardProps {
  date: string;
  mood: string;
  title: string;
  tag: string;
  onClick: () => void;
}

const RecentEntryCard = ({ date, mood, title, tag, onClick }: RecentEntryCardProps) => (
  <div 
    onClick={onClick}
    className="bg-card p-6 rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-foreground/5 hover:-translate-y-1 transition-transform duration-300 cursor-pointer group"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="font-mono text-xs text-foreground/40 uppercase tracking-widest">{date}</div>
      <div className="text-lg grayscale group-hover:grayscale-0 transition-all duration-300">{mood}</div>
    </div>
    <h3 className="font-serif text-xl mb-3 text-foreground leading-snug group-hover:text-human transition-colors">
      {title}
    </h3>
    <div className="inline-block px-3 py-1 bg-background rounded-full font-mono text-[10px] text-foreground/60 font-medium">
      #{tag}
    </div>
  </div>
);

interface FeedProps {
  isFocused: boolean;
  entries: Array<{
    id: string;
    title: string | null;
    mood_emoji: string | null;
    tags: string[];
    created_at: string;
  }>;
  onEntryClick: (id: string) => void;
}

const Feed = ({ isFocused, entries, onEntryClick }: FeedProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (entries.length === 0) {
    return (
      <div className={`mt-24 max-w-4xl mx-auto zen-fade ${isFocused ? 'zen-mode-active' : 'opacity-100'}`}>
        <div className="flex items-center gap-4 mb-8">
          <div className="h-px bg-foreground/10 flex-1"></div>
          <span className="font-mono text-xs text-foreground/40 uppercase tracking-widest">Recent Memories</span>
          <div className="h-px bg-foreground/10 flex-1"></div>
        </div>
        <div className="text-center py-12 text-foreground/40">
          <p className="font-serif text-xl mb-2">Your story begins here.</p>
          <p className="text-sm">Share your first thought above to start your legacy.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`mt-24 max-w-4xl mx-auto zen-fade ${isFocused ? 'zen-mode-active' : 'opacity-100'}`}>
      <div className="flex items-center gap-4 mb-8">
        <div className="h-px bg-foreground/10 flex-1"></div>
        <span className="font-mono text-xs text-foreground/40 uppercase tracking-widest">Recent Memories</span>
        <div className="h-px bg-foreground/10 flex-1"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {entries.slice(0, 3).map((entry) => (
          <RecentEntryCard 
            key={entry.id} 
            date={formatDate(entry.created_at)}
            mood={entry.mood_emoji || '📝'}
            title={entry.title || 'Untitled Entry'}
            tag={entry.tags?.[0] || 'Journal'}
            onClick={() => onEntryClick(entry.id)}
          />
        ))}
      </div>
    </div>
  );
};

const AuriAgent = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-40 flex flex-col items-end pointer-events-none hidden md:flex">
      {/* Chat Bubble */}
      <div className={`pointer-events-auto bg-card p-4 rounded-2xl rounded-br-none shadow-xl border border-foreground/5 mb-4 max-w-xs transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
        <p className="text-sm text-foreground leading-relaxed">
          I noticed you paused. Want to try a breathing exercise before writing?
        </p>
        <div className="mt-3 flex gap-2">
          <button className="text-xs bg-background px-3 py-1.5 rounded-full hover:bg-human hover:text-white transition-colors">Yes, please</button>
          <button className="text-xs bg-transparent px-3 py-1.5 rounded-full text-foreground/40 hover:text-foreground" onClick={() => setIsOpen(false)}>Not now</button>
        </div>
      </div>

      {/* Orb Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto group relative w-14 h-14 rounded-full shadow-2xl transition-transform hover:scale-110 flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-card"></div>
        <div className="absolute inset-0 auri-orb opacity-80"></div>
        <MessageSquare className="relative z-10 text-white w-6 h-6" />
        
        {/* Tooltip */}
        {!isOpen && (
          <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 whitespace-nowrap bg-foreground text-background text-xs py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
            Ask Auri
          </div>
        )}
      </button>
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { entries, processing, createEntry, loading: entriesLoading } = useEntries();
  const [isFocused, setIsFocused] = useState(false);
  const [dateStr, setDateStr] = useState('');

  const userName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Friend';

  useEffect(() => {
    // Redirect unauthenticated users to auth page
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const date = new Date();
    setDateStr(date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
  }, []);

  const handleSubmit = async (text: string) => {
    const entry = await createEntry(text);
    if (entry) {
      navigate(`/entry/${entry.id}`);
    }
  };

  const handleEntryClick = (id: string) => {
    navigate(`/entry/${id}`);
  };

  // Show loader while auth is loading or while fetching entries for logged-in user
  if (authLoading || (user && entriesLoading)) {
    return <FullPageLoader />;
  }

  // If not logged in and auth finished loading, don't render (redirect will happen)
  if (!user) {
    return <FullPageLoader />;
  }

  return (
    <ProtectedVault>
      <div className="min-h-screen relative bg-background">
        <div className="noise-overlay"></div>
        
        <DashboardSidebar isFocused={isFocused} />
        
        <main className={`transition-all duration-500 ${isFocused ? 'pl-0' : 'md:pl-64'} min-h-screen p-6 md:p-12 relative z-10`}>
          
          {/* Date Header */}
          <div className={`text-center mb-12 zen-fade ${isFocused ? 'opacity-50' : 'opacity-100'}`}>
            <h1 className="font-serif text-4xl md:text-5xl text-foreground opacity-90">{dateStr}</h1>
          </div>

          <div className="max-w-4xl mx-auto">
            <DailyPrompt userName={userName} onRefresh={() => {}} />
            <MainEditor 
              isFocused={isFocused} 
              setIsFocused={setIsFocused} 
              onSubmit={handleSubmit}
              isProcessing={processing}
            />
            <Feed 
              isFocused={isFocused} 
              entries={entries}
              onEntryClick={handleEntryClick}
            />
          </div>

        </main>

        <AuriAgent />
        <MobileNavigation />
      </div>
    </ProtectedVault>
  );
};

export default Home;
