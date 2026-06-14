import React, { useEffect, useRef, useState } from 'react';
import { 
  ArrowRight, 
  Smartphone, 
  Mic, 
  Calendar, 
  CheckCircle,
  Loader2,
  Menu,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * Aurea.ai - 2025 Mobile App Waitlist
 * * Design System:
 * - Vibe: Cinematic, Float-y, Premium
 * - Tech: React + Native CSS Animations (No GSAP)
 * - Colors: Paper (#F2F0E9), Charcoal (#1A1A1A), Gold (#D4A373)
 */

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@300;400;500&display=swap');

body {
  font-family: 'Inter', sans-serif;
  background-color: #F2F0E9;
  color: #111111;
  overflow-x: hidden;
}

.serif { font-family: 'Instrument Serif', serif; }
.mono { font-family: 'JetBrains Mono', monospace; }

/* Texture Overlay */
.noise-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 50;
  opacity: 0.04;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}

/* Skeleton Shimmer */
.skeleton {
  background: #E5E5E5;
  background-image: linear-gradient(90deg, #E5E5E5 0px, #F0F0F0 40px, #E5E5E5 80px);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite linear;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

/* Text Reveal Animation */
.char-reveal {
  display: inline-block;
  opacity: 0;
  transform: translateY(100%);
  animation: revealUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes revealUp {
  to { opacity: 1; transform: translateY(0); }
}

/* Floating Animation */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

.floating-phones {
  animation: float 6s ease-in-out infinite;
}

/* Scroll Trigger Fade In */
.scroll-fade-in {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 1s ease, transform 1s cubic-bezier(0.16, 1, 0.3, 1);
}
.scroll-fade-in.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Horizontal Scroll Container */
.horizontal-scroller {
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding-bottom: 2rem;
  scrollbar-width: none; /* Firefox */
}
.horizontal-scroller::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

/* Confetti Burst */
@keyframes burst {
  0% { transform: translate(0, 0) scale(0); opacity: 1; }
  100% { transform: translate(var(--tx), var(--ty)) scale(1); opacity: 0; }
}

.confetti-particle {
  position: absolute;
  width: 6px;
  height: 6px;
  background: #D4A373;
  border-radius: 50%;
  animation: burst 0.8s ease-out forwards;
}

/* Navbar Float Entry */
@keyframes nav-entry {
  from { width: 40px; opacity: 0; }
  to { width: auto; opacity: 1; }
}
`;

// --- Hooks ---

const useScrollTrigger = (ref) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [ref]);

  return isVisible;
};

// --- Hook: Scroll Direction & Position ---
const useScrollControl = () => {
  const [scrollDir, setScrollDir] = useState<'up' | 'down'>('up');
  const [pastHero, setPastHero] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const heroHeight = window.innerHeight * 0.8;

      if (currentY > lastScrollY && currentY > 50) {
        setScrollDir('down');
      } else {
        setScrollDir('up');
      }

      setPastHero(currentY > heroHeight);
      setLastScrollY(currentY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return { scrollDir, pastHero };
};

// --- Component: Mobile Nav Pill (Top) ---
const MobileNavPill = () => {
  const { scrollDir } = useScrollControl();
  const navigate = useNavigate();
  const isVisible = scrollDir === 'up';

  return (
    <div 
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 md:hidden transition-all duration-400 ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-16 opacity-0'
      }`}
      style={{ transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease' }}
    >
      <div className="flex items-center gap-3 px-4 py-2 bg-card/80 backdrop-blur-xl rounded-full border border-border/50 shadow-lg">
        {/* Brand */}
        <div className="w-7 h-7 bg-foreground rounded-full flex items-center justify-center text-background">
          <span className="font-serif italic font-bold text-xs">A</span>
        </div>
        
        <div className="w-px h-4 bg-border"></div>
        
        {/* Action */}
        <button 
          onClick={() => navigate('/auth')}
          className="mono text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Sign In
        </button>
      </div>
    </div>
  );
};

// --- Component: Sticky Action Bar (Bottom) ---
const StickyActionBar = ({ onJoin }: { onJoin: () => void }) => {
  const { pastHero } = useScrollControl();
  const isVisible = pastHero;

  return (
    <div 
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden transition-transform duration-500 ${
        isVisible ? 'translate-y-0' : 'translate-y-24'
      }`}
      style={{ transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <button 
        onClick={onJoin}
        className="flex items-center gap-2 px-6 py-3 bg-foreground text-background rounded-full font-medium shadow-xl hover:opacity-90 transition-opacity"
      >
        Join Waitlist <ArrowRight size={16} />
      </button>
    </div>
  );
};

// --- Components ---

const LoadingScreen = ({ onLoadComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onLoadComplete();
    }, 2000); // Simulate load time
    return () => clearTimeout(timer);
  }, [onLoadComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#F2F0E9] flex flex-col items-center justify-center">
      <div className="flex gap-8 mb-8">
        <div className="w-[120px] h-[240px] skeleton rounded-[24px]"></div>
        <div className="w-[120px] h-[240px] skeleton rounded-[24px]"></div>
      </div>
      <div className="mono text-xs uppercase tracking-widest text-[#1A1A1A]/40 animate-pulse">
        Loading Assets...
      </div>
    </div>
  );
};

const FloatingNavbar = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Hide on scroll down, Show on scroll up
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const scrollToHero = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div 
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-[1000] transition-all duration-500 ease-in-out ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-[150%] opacity-0'}`}
    >
      <div 
        className={`
          flex items-center gap-4 sm:gap-6 px-3 p-2 rounded-full border border-[#1A1A1A]/5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]
          bg-[#F2F0E9]/60 backdrop-blur-xl transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) overflow-hidden
          ${isMounted ? 'max-w-[600px] opacity-100' : 'max-w-[40px] opacity-0'}
        `}
      >
        {/* Left: Brand */}
        <div className="flex items-center gap-3 pl-2 sm:pl-4 pr-2 border-r border-[#1A1A1A]/5 h-6">
          <div className="w-5 h-5 bg-[#1A1A1A] rounded-full flex items-center justify-center text-[#F2F0E9] shrink-0">
            <span className="serif italic text-[10px] leading-none mt-[1px]">A</span>
          </div>
          <span className="mono text-[10px] text-[#1A1A1A]/60 uppercase tracking-wider hidden sm:block whitespace-nowrap">Aurea Mobile</span>
        </div>

        {/* Center: Links (Desktop) */}
        <div className="hidden md:flex items-center gap-6">
          {['Features', 'Roadmap', 'Haptics'].map(link => (
            <button key={link} className="serif italic text-sm text-[#1A1A1A]/80 hover:text-[#D4A373] transition-colors relative group">
              {link}
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#D4A373] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </button>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 pl-2">
          <button className="text-xs font-medium text-[#1A1A1A] hover:text-[#D4A373] transition-colors px-2 hidden sm:block whitespace-nowrap">
            Sign In
          </button>
          <button 
            onClick={scrollToHero}
            className="bg-[#1A1A1A] text-white px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-black transition-transform active:scale-95 whitespace-nowrap"
          >
            Get Early Access
          </button>
        </div>
      </div>
    </div>
  );
};

const HeroSection = () => {
  const containerRef = useRef(null);
  const phonesRef = useRef(null);
  const btnRef = useRef(null);
  const [email, setEmail] = useState('');
  const [subscriptionState, setSubscriptionState] = useState('idle'); // idle, loading, success

  // Parallax Effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!phonesRef.current) return;
      
      const x = (e.clientX / window.innerWidth - 0.5) * 15;
      const y = (e.clientY / window.innerHeight - 0.5) * 15;
      
      phonesRef.current.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${-y}deg)`;
      
      // Magnetic Button (Simple version)
      if (btnRef.current && subscriptionState === 'idle') {
        const btnRect = btnRef.current.getBoundingClientRect();
        const btnX = btnRect.left + btnRect.width / 2;
        const btnY = btnRect.top + btnRect.height / 2;
        const dist = Math.hypot(e.clientX - btnX, e.clientY - btnY);
        
        if (dist < 100) {
          btnRef.current.style.transform = `translate(${(e.clientX - btnX) * 0.2}px, ${(e.clientY - btnY) * 0.2}px)`;
        } else {
          btnRef.current.style.transform = 'translate(0px, 0px)';
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [subscriptionState]);

  const handleSubscribe = () => {
    if (!email) return;
    setSubscriptionState('loading');
    setTimeout(() => {
      setSubscriptionState('success');
    }, 1500);
  };

  const title = "Your Legacy. In Your Pocket.";
  
  return (
    <section ref={containerRef} className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden pt-32">
      
      {/* 3D Phones Visual (With Parallax + CSS Float) */}
      <div className="floating-phones relative z-10 mb-16">
        <div ref={phonesRef} className="flex gap-8 transition-transform duration-100 ease-out" style={{ transformStyle: 'preserve-3d' }}>
          
          {/* iPhone Mockup */}
          <div className="w-[200px] h-[400px] bg-[#1A1A1A] rounded-[40px] border-[8px] border-[#333] shadow-2xl relative overflow-hidden flex flex-col transform translate-z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#1A1A1A] rounded-b-xl z-20"></div>
            <div className="flex-1 bg-white p-4 pt-12 flex flex-col gap-4">
              <div className="h-32 bg-stone-100 rounded-xl"></div>
              <div className="h-8 w-3/4 bg-stone-100 rounded"></div>
              <div className="h-4 w-1/2 bg-stone-100 rounded"></div>
              <div className="mt-auto h-16 bg-[#D4A373] rounded-xl flex items-center justify-center text-white">
                <Mic size={24} />
              </div>
            </div>
          </div>

          {/* Pixel Mockup */}
          <div className="w-[190px] h-[390px] bg-[#F2F0E9] rounded-[24px] border-[8px] border-[#CCC] shadow-2xl relative overflow-hidden transform translate-y-12 translate-z-0">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#1A1A1A] rounded-full z-20"></div>
            <div className="flex-1 bg-[#1A1A1A] p-4 pt-12 flex flex-col gap-4">
              <div className="flex gap-2 overflow-hidden">
                <div className="h-24 w-20 bg-white/10 rounded-lg shrink-0"></div>
                <div className="h-24 w-20 bg-white/10 rounded-lg shrink-0"></div>
              </div>
              <div className="h-40 bg-white/5 rounded-xl border border-white/10 p-4">
                <div className="w-8 h-8 rounded-full bg-[#D4A373] mb-2"></div>
                <div className="h-2 w-full bg-white/20 rounded mb-2"></div>
                <div className="h-2 w-2/3 bg-white/20 rounded"></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Text Content */}
      <div className="text-center z-20 px-6">
        <h1 className="serif text-5xl md:text-7xl lg:text-8xl text-[#1A1A1A] mb-6 overflow-hidden">
          {title.split("").map((char, i) => (
            <span 
              key={i} 
              className="char-reveal inline-block whitespace-pre"
              style={{ animationDelay: `${0.5 + i * 0.05}s` }}
            >
              {char}
            </span>
          ))}
        </h1>
        
        <p className="font-light text-xl text-[#1A1A1A]/60 mb-10 opacity-0 animate-[revealUp_1s_ease_1.5s_forwards]">
          The complete Aurea experience, coming to iOS & Android.
        </p>

        {/* CTA */}
        <div className="flex flex-col items-center gap-4 opacity-0 animate-[revealUp_1s_ease_1.8s_forwards]">
          
          {subscriptionState === 'success' ? (
            <div className="relative flex items-center gap-3 bg-[#1A1A1A] text-white px-8 py-3 rounded-full animate-[revealUp_0.5s_ease_forwards]">
              <CheckCircle size={20} className="text-[#D4A373]" />
              <span className="font-medium">You're on the list.</span>
              
              {/* Confetti Particles */}
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i}
                  className="confetti-particle"
                  style={{
                    ['--tx' as string]: `${(Math.random() - 0.5) * 150}px`,
                    ['--ty' as string]: `${(Math.random() - 0.5) * 150}px`,
                    left: '50%',
                    top: '50%'
                  } as React.CSSProperties}
                ></div>
              ))}
            </div>
          ) : (
            <div className={`flex items-center gap-2 bg-white p-1 pr-2 rounded-full border border-[#1A1A1A]/10 shadow-lg max-w-sm w-full transition-all duration-300 ${subscriptionState === 'loading' ? 'opacity-80 scale-95' : ''}`}>
              <input 
                type="email" 
                placeholder="Enter email for early access" 
                className="flex-1 px-4 py-3 rounded-full bg-transparent outline-none text-[#1A1A1A] placeholder-[#1A1A1A]/30"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={subscriptionState === 'loading'}
              />
              <button 
                ref={btnRef}
                onClick={handleSubscribe}
                disabled={subscriptionState === 'loading'}
                className="bg-[#1A1A1A] text-white px-6 py-3 rounded-full font-medium hover:bg-black transition-transform whitespace-nowrap min-w-[120px] flex justify-center"
              >
                {subscriptionState === 'loading' ? <Loader2 size={20} className="animate-spin" /> : 'Join Waitlist'}
              </button>
            </div>
          )}
          
          <span className={`mono text-xs uppercase tracking-widest text-[#D4A373] transition-opacity duration-300 ${subscriptionState === 'success' ? 'opacity-0' : 'opacity-100'}`}>
            Launching Q1 2026
          </span>
        </div>
      </div>

    </section>
  );
};

const FeatureScroll = () => {
  const sectionRef = useRef(null);
  const isVisible = useScrollTrigger(sectionRef);

  return (
    <section ref={sectionRef} className="py-32 px-6 max-w-6xl mx-auto">
      {/* Feature 1 */}
      <div className={`flex flex-col md:flex-row items-center gap-16 mb-32 scroll-fade-in ${isVisible ? 'visible' : ''}`}>
        <div className="flex-1 text-right md:text-left order-2 md:order-1">
          <h2 className="serif text-4xl mb-4 text-[#1A1A1A]">Voice Everywhere.</h2>
          <p className="text-lg text-[#1A1A1A]/60 leading-relaxed font-light">
            Capture moments as they happen. The mobile app features our new "Magic Mic" 2.0 with instant, on-device transcription and emotion detection.
          </p>
        </div>
        <div className="flex-1 order-1 md:order-2 flex justify-center">
          <div className="w-64 h-64 bg-white rounded-3xl shadow-xl flex items-center justify-center border border-[#1A1A1A]/5 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center gap-1">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="w-2 bg-[#D4A373] rounded-full animate-pulse" style={{ height: Math.random() * 40 + 20 + 'px', animationDelay: i * 0.1 + 's' }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Feature 2 */}
      <div className={`flex flex-col md:flex-row items-center gap-16 scroll-fade-in ${isVisible ? 'visible' : ''}`} style={{ transitionDelay: '0.2s' }}>
        <div className="flex-1 flex justify-center">
          <div className="w-64 h-64 bg-[#1A1A1A] rounded-3xl shadow-xl flex flex-col p-6 relative overflow-hidden">
            <div className="w-full h-2 bg-[#333] rounded mb-4"></div>
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-[#D4A373]"></div>
                <div className="w-3/4 h-2 bg-[#333] rounded"></div>
              </div>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-[#6366f1]"></div>
                <div className="w-1/2 h-2 bg-[#333] rounded"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1">
          <h2 className="serif text-4xl mb-4 text-[#1A1A1A]">Haptic Memories.</h2>
          <p className="text-lg text-[#1A1A1A]/60 leading-relaxed font-light">
            Feel your timeline. Scroll through years of memories with satisfying haptic feedback that grounds you in your history.
          </p>
        </div>
      </div>
    </section>
  );
};

const RoadmapScroll = () => {
  const containerRef = useRef(null);
  const isVisible = useScrollTrigger(containerRef);

  const milestones = [
    { title: "Alpha Testing", date: "Completed", status: "done", desc: "Internal team testing & core architecture." },
    { title: "Beta Access", date: "Q4 2025", status: "active", desc: "Waitlist invites sent in batches." },
    { title: "Global Launch", date: "Q1 2026", status: "future", desc: "iOS App Store & Google Play release." },
    { title: "Family Features", date: "Q3 2026", status: "future", desc: "Shared journals and collaborative timelines." },
  ];

  return (
    <section ref={containerRef} className="bg-[#1A1A1A] text-[#F2F0E9] py-32 overflow-hidden flex flex-col justify-center">
      <div className={`px-12 mb-12 scroll-fade-in ${isVisible ? 'visible' : ''}`}>
        <h2 className="serif text-4xl">The Path to Launch</h2>
      </div>
      
      {/* Horizontal Scroll Area */}
      <div className="horizontal-scroller flex px-12 items-center gap-12 snap-x">
        
        {/* Timeline Line Visual */}
        <div className="absolute left-0 right-0 h-1 bg-white/10 top-1/2 -translate-y-1/2 z-0 hidden md:block"></div>
        
        {milestones.map((m, i) => (
          <div 
            key={i} 
            className={`
              relative z-10 flex flex-col items-start min-w-[280px] snap-center
              scroll-fade-in ${isVisible ? 'visible' : ''}
            `}
            style={{ transitionDelay: `${i * 0.1}s` }}
          >
            <div className={`w-4 h-4 rounded-full mb-8 ${m.status === 'done' ? 'bg-[#D4A373]' : m.status === 'active' ? 'bg-white animate-pulse' : 'bg-[#333]'}`}></div>
            <div className="mono text-xs uppercase tracking-widest text-[#D4A373] mb-2">{m.date}</div>
            <h3 className="serif text-3xl mb-2">{m.title}</h3>
            <p className="text-white/50 text-sm">{m.desc}</p>
          </div>
        ))}
        
        {/* End Spacer */}
        <div className="min-w-[50px]"></div>
      </div>
    </section>
  );
};

// --- Main Page ---
const WaitlistPage = () => {
  const [loading, setLoading] = useState(true);

  return (
    <>
      {loading && <LoadingScreen onLoadComplete={() => setLoading(false)} />}
      
      <div className={`min-h-screen relative bg-[#F2F0E9] transition-opacity duration-1000 ${loading ? 'opacity-0' : 'opacity-100'}`}>
        <style>{styles}</style>
        <div className="noise-overlay"></div>
        
        {/* Mobile Navigation */}
        <MobileNavPill />
        <StickyActionBar onJoin={() => document.querySelector('#waitlist')?.scrollIntoView({ behavior: 'smooth' })} />
        
        <FloatingNavbar />
        <HeroSection />
        <FeatureScroll />
        <RoadmapScroll />
        
        <footer className="py-20 text-center border-t border-[#111]/10 mt-20">
          <p className="serif text-2xl mb-4 text-[#1A1A1A]">Ready to capture your life?</p>
          <button className="bg-[#1A1A1A] text-white px-8 py-3 rounded-full font-medium hover:bg-black transition-colors">
            Join the Waitlist
          </button>
          <p className="mt-8 text-[10px] mono uppercase tracking-widest text-[#1A1A1A]/40">© 2025 Aurea Inc.</p>
        </footer>
      </div>
    </>
  );
};

export default WaitlistPage;
