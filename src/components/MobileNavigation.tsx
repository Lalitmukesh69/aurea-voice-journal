import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Sparkles, 
  BookOpen, 
  Mic, 
  Activity, 
  Menu, 
  Settings, 
  LogOut, 
  MoreHorizontal,
  Crown,
  Pause,
  Square,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useEntries } from '@/hooks/useEntries';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';
import { toast } from 'sonner';

interface VoiceReactiveWaveformMobileProps {
  audioLevels: number[];
}

const VoiceReactiveWaveformMobile = ({ audioLevels }: VoiceReactiveWaveformMobileProps) => {
  return (
    <div className="flex items-center gap-1 h-12 mb-6">
      {audioLevels.map((height, i) => (
        <div 
          key={i} 
          className="wave-bar transition-all duration-75" 
          style={{ 
            height: `${height}px`,
            animationDelay: `${i * 0.1}s`,
          }}
        ></div>
      ))}
    </div>
  );
};

interface RecordingInterfaceProps {
  onClose: () => void;
  onTranscription: (text: string) => void;
}

const RecordingInterface = ({ onClose, onTranscription }: RecordingInterfaceProps) => {
  const {
    isRecording,
    isPaused,
    isTranscribing,
    audioLevels,
    startRecording,
    stopRecording,
    togglePause,
  } = useVoiceRecording({
    onTranscription: (text) => {
      onTranscription(text);
      onClose();
    },
  });

  // Start recording when component mounts
  useEffect(() => {
    startRecording();
  }, []);

  const handleStop = async () => {
    await stopRecording();
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center animate-fade-in">
      {/* Voice-Reactive Waveform */}
      {!isPaused && !isTranscribing && (
        <VoiceReactiveWaveformMobile audioLevels={audioLevels} />
      )}
      
      {/* Paused State Indicator */}
      {isPaused && !isTranscribing && (
        <div className="flex items-center gap-1 h-12 mb-6">
          {[...Array(12)].map((_, i) => (
            <div 
              key={i} 
              className="wave-bar" 
              style={{ height: '8px' }}
            ></div>
          ))}
        </div>
      )}

      {/* Transcribing State */}
      {isTranscribing && (
        <div className="flex items-center gap-2 h-12 mb-6">
          <Loader2 size={24} className="animate-spin text-[#F2F0E9]" />
        </div>
      )}
      
      <div className="text-[#F2F0E9] font-serif text-2xl mb-2 text-center">
        {isTranscribing ? 'Transcribing...' : isPaused ? 'Paused' : 'Listening...'}
      </div>
      <div className="text-[#F2F0E9]/60 font-mono text-xs uppercase tracking-widest mb-8">
        {isTranscribing ? 'Please wait' : isPaused ? 'Tap mic to resume' : 'Tap stop to finish'}
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-4">
        {/* Pause/Resume Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); togglePause(); }}
          disabled={isTranscribing}
          className={`
            w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300
            ${isPaused 
              ? 'bg-[#E07A5F] text-white' 
              : 'bg-[#F2F0E9]/20 text-[#F2F0E9] border border-[#F2F0E9]/30'
            }
            ${isTranscribing ? 'opacity-50 cursor-not-allowed' : 'hover:scale-95'}
          `}
        >
          {isPaused ? (
            <Mic size={20} />
          ) : (
            <Pause size={20} />
          )}
        </button>

        {/* Stop Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); handleStop(); }}
          disabled={isTranscribing}
          className={`
            w-16 h-16 rounded-full bg-[#F2F0E9] text-[#1A1A1A] flex items-center justify-center transition-transform
            ${isTranscribing ? 'opacity-50 cursor-not-allowed' : 'hover:scale-95'}
          `}
        >
          {isTranscribing ? (
            <Loader2 size={24} className="animate-spin" />
          ) : (
            <Square size={20} className="fill-current" />
          )}
        </button>
      </div>
    </div>
  );
};

const ContextDrawer = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { totalEntries } = useEntries();

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/notionists/svg?seed=${userName}`;

  const handleSignOut = async () => {
    await signOut();
    onClose();
    navigate('/');
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/10 backdrop-blur-sm z-30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className={`fixed bottom-24 left-4 right-4 bg-white rounded-3xl p-6 shadow-2xl z-40 transform transition-all duration-400 ${isOpen ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-95 pointer-events-none'}`}>
        
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
           <div className="w-12 h-12 rounded-full bg-stone-200 overflow-hidden">
             <img src={avatarUrl} alt="User" className="w-full h-full object-cover" />
           </div>
           <div>
             <div className="font-serif text-lg text-[#1A1A1A]">{userName}'s Journal</div>
             <div className="text-xs text-gray-400 font-mono uppercase tracking-wide">Premium Plan</div>
           </div>
        </div>

        <div className="space-y-2">
          <button 
            onClick={() => { navigate('/legacy-book'); onClose(); }}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-[#1A1A1A] transition-colors"
          >
             <MoreHorizontal size={20} className="text-gray-400" />
             <span className="font-medium">Legacy Book Progress</span>
             <span className="ml-auto text-xs font-mono bg-[#E07A5F]/10 text-[#E07A5F] px-2 py-1 rounded-full">{totalEntries}/365</span>
          </button>
          <button 
            onClick={() => { navigate('/upgrade'); onClose(); }}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-amber-50 text-[#1A1A1A] transition-colors"
          >
            <Crown size={20} className="text-[#D4A373]" />
            <span className="font-medium">Upgrade</span>
            <span className="ml-auto text-[9px] font-bold uppercase bg-[#D4A373] text-white px-1.5 py-0.5 rounded-full">PRO</span>
          </button>
          <button 
            onClick={() => { navigate('/settings'); onClose(); }}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-[#1A1A1A] transition-colors"
          >
            <Settings size={20} className="text-gray-400" />
            <span className="font-medium">Settings</span>
          </button>
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
          >
            <LogOut size={20} className="opacity-50" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { createEntry, processing } = useEntries();
  const [isRecording, setIsRecording] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/home') return 'home';
    if (path === '/entries' || path.startsWith('/entry/')) return 'library';
    if (path === '/timeline') return 'timeline';
    return 'home';
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location.pathname]);

  // Close menu when recording starts
  useEffect(() => {
    if (isRecording) setIsMenuOpen(false);
  }, [isRecording]);

  const handleTranscription = async (text: string) => {
    if (text.trim()) {
      toast.success('Recording transcribed! Creating entry...');
      const entry = await createEntry(text);
      if (entry) {
        navigate(`/entry/${entry.id}`);
      }
    }
  };

  const navItems = [
    { id: 'home', icon: Sparkles, label: 'Home', path: '/home' },
    { id: 'library', icon: BookOpen, label: 'Library', path: '/entries' },
    { id: 'hero', icon: Mic, label: 'Capture', isHero: true },
    { id: 'timeline', icon: Activity, label: 'Timeline', path: '/timeline' },
    { id: 'menu', icon: Menu, label: 'Menu', isMenu: true },
  ];

  const handleTabClick = (id: string, path?: string) => {
    if (id === 'hero') {
      setIsRecording(true);
    } else if (id === 'menu') {
      setIsMenuOpen(!isMenuOpen);
    } else if (path) {
      setActiveTab(id);
      setIsMenuOpen(false);
      navigate(path);
    }
  };

  return (
    <>
      <ContextDrawer isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* The Dock Container */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md md:hidden">
        <div 
          className={`
            dock-container relative 
            ${isRecording 
              ? 'h-[400px] bg-[#1A1A1A] rounded-3xl shadow-2xl w-full' 
              : 'h-[72px] bg-white/80 backdrop-blur-xl rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.1)] border border-white/50 w-full'
            }
          `}
        >
          {/* Standard Navigation State */}
          <div className={`dock-content absolute inset-0 flex items-center justify-between px-2 ${isRecording ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              
              if (item.isHero) {
                return (
                  <div key={item.id} className="relative -top-6">
                    <button 
                      onClick={() => handleTabClick(item.id)}
                      disabled={processing}
                      className={`
                        hero-pulse w-16 h-16 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center shadow-xl border-4 border-[#F2F0E9] transition-transform active:scale-95
                        ${processing ? 'opacity-50 cursor-not-allowed' : ''}
                      `}
                    >
                      {processing ? <Loader2 size={24} className="animate-spin" /> : <Mic size={24} />}
                    </button>
                  </div>
                );
              }

              return (
                <button 
                  key={item.id}
                  onClick={() => handleTabClick(item.id, item.path)}
                  className={`
                    relative w-12 h-12 flex flex-col items-center justify-center rounded-full transition-all duration-300
                    ${isActive ? 'text-[#1A1A1A]' : 'text-gray-400 hover:text-gray-600'}
                  `}
                >
                  <item.icon 
                    size={24} 
                    strokeWidth={isActive ? 2.5 : 2}
                    className="transition-all duration-300" 
                  />
                  {/* Active Dot Indicator */}
                  <span className={`absolute bottom-2 w-1 h-1 bg-[#1A1A1A] rounded-full transition-transform duration-300 ${isActive ? 'scale-100' : 'scale-0'}`}></span>
                </button>
              );
            })}
          </div>

          {/* Recording State (Morphed) */}
          {isRecording && (
            <RecordingInterface 
              onClose={() => setIsRecording(false)} 
              onTranscription={handleTranscription}
            />
          )}

        </div>
      </div>
    </>
  );
};

export default MobileNavigation;
