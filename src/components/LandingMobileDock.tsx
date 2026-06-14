import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  LayoutGrid 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const LandingMobileDock = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [scrollState, setScrollState] = useState('top');
  const [ctaText, setCtaText] = useState('Start Journaling');
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      
      if (currentY > lastScrollY && currentY > 50) {
        setScrollState('down');
      } else {
        setScrollState('up');
      }

      if (currentY < 400) {
        setCtaText('Start Journaling');
      } else if (currentY >= 400 && currentY < 1200) {
        setCtaText('Pick a Plan');
      } else {
        setCtaText('Begin Chapter One');
      }

      setLastScrollY(currentY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const dockScale = scrollState === 'down' && !isExpanded ? 'scale-90 opacity-80' : 'scale-100 opacity-100';
  const dockHeight = isExpanded ? 'h-[320px]' : 'h-[64px]';
  const dockRadius = isExpanded ? 'rounded-[32px]' : 'rounded-full';
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    
    if (error) {
      toast.error('Failed to sign in with Google. Please try again.');
      console.error('Google sign-in error:', error);
      setIsLoading(false);
    }
  };

  const handleCtaClick = async () => {
    if (ctaText === 'Pick a Plan') {
      navigate('/upgrade');
    } else {
      // Start Journaling or Begin Chapter One -> Google OAuth
      await handleGoogleSignIn();
    }
  };

  const handleNavClick = (section: string) => {
    setIsExpanded(false);
    if (section === 'Features') {
      document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'Pricing') {
      document.querySelector('#pricing')?.scrollIntoView({ behavior: 'smooth' });
    } else if (section === 'Manifesto') {
      document.querySelector('#manifesto')?.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  return (
    <div className="fixed bottom-6 left-0 right-0 flex justify-center z-[999] pointer-events-none md:hidden">
      <div 
        className={`
          landing-glass-dock pointer-events-auto w-[90%] max-w-sm overflow-hidden
          ${dockHeight} ${dockRadius} ${dockScale}
          landing-dock-transition relative flex flex-col justify-end
        `}
      >
        
        {/* EXPANDED STATE CONTENT (Menu) */}
        <div className={`absolute inset-0 p-8 flex flex-col justify-between transition-opacity duration-300 ${isExpanded ? 'opacity-100 delay-100' : 'opacity-0 pointer-events-none'}`}>
          
          {/* Navigation Rows */}
          <div className="space-y-6 pt-2">
            <button onClick={() => handleNavClick('Features')} className="block font-serif text-3xl text-ink hover:text-human transition-colors text-left w-full">Features</button>
            <button onClick={() => handleNavClick('Pricing')} className="block font-serif text-3xl text-ink hover:text-human transition-colors text-left w-full">Pricing</button>
            <button onClick={() => handleNavClick('Manifesto')} className="block font-serif text-3xl text-ink hover:text-human transition-colors text-left w-full">Manifesto</button>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between border-t border-ink/10 pt-6">
            <div className="flex gap-6 font-mono text-xs uppercase tracking-widest text-ink/60">
              <button onClick={handleGoogleSignIn} disabled={isLoading} className="hover:text-ink disabled:opacity-50">
                {isLoading ? 'Loading...' : 'Sign In'}
              </button>
              <button onClick={() => { setIsExpanded(false); navigate('/waitlist'); }} className="hover:text-ink">
                Get App
              </button>
            </div>
            
            {/* Close Button */}
            <button 
              onClick={() => setIsExpanded(false)}
              className="w-10 h-10 rounded-full bg-ink/5 flex items-center justify-center text-ink hover:bg-ink hover:text-bone transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* COLLAPSED STATE CONTENT (Pill) */}
        <div 
          className={`
            absolute bottom-0 left-0 right-0 h-[64px] px-2 flex items-center justify-between
            transition-all duration-300 ${isExpanded ? 'opacity-0 pointer-events-none translate-y-4' : 'opacity-100 translate-y-0'}
          `}
        >
          {/* Left: Logo Icon */}
          <div className="w-12 h-12 flex items-center justify-center">
            <div className="w-8 h-8 bg-ink rounded-full flex items-center justify-center text-bone">
              <span className="font-serif italic font-bold text-sm">A</span>
            </div>
          </div>

          {/* Center: Contextual CTA (The Magic Button) */}
          <button 
            key={ctaText}
            onClick={handleCtaClick}
            disabled={isLoading}
            className="flex-1 h-full flex items-center justify-center font-mono text-sm font-bold text-ink tracking-wide uppercase group overflow-hidden disabled:opacity-50"
          >
            <span className="landing-text-slide-enter flex items-center gap-2">
              {isLoading ? 'Connecting...' : ctaText}
              {ctaText === 'Start Journaling' && !isLoading && <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />}
            </span>
          </button>

          {/* Right: Menu Trigger */}
          <button 
            onClick={() => setIsExpanded(true)}
            className="w-12 h-12 flex items-center justify-center text-ink/60 hover:text-ink transition-colors"
          >
            <LayoutGrid size={20} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default LandingMobileDock;
