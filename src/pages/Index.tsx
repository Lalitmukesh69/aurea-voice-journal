import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Mic, 
  Sparkles, 
  Lock, 
  Activity,
  Fingerprint,
  Library,
  MessageSquare,
  Check
} from 'lucide-react';
import LandingMobileDock from '@/components/LandingMobileDock';

const FloatingDock = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDarkBg, setIsDarkBg] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const darkSections = document.querySelectorAll('.bg-ink');
      let isOverDark = false;
      // Precision check: Center of the dock (bottom ~24px, height ~60px -> ~54px center)
      const checkY = window.innerHeight - 50; 

      darkSections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (checkY >= rect.top && checkY <= rect.bottom) {
          isOverDark = true;
        }
      });
      setIsDarkBg(isOverDark);
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-[90%] md:max-w-fit hidden md:block">
      <div 
        className={`
          relative mx-auto bg-white/10 backdrop-blur-xl border border-white/20 
          shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] 
          rounded-full px-6 py-3 md:py-4
          transition-all duration-300 ease-out
          flex items-center justify-between gap-6 md:gap-12
          ${isHovered ? 'scale-105 px-8' : 'scale-100'}
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/10 transition-colors group">
          <Activity className={`w-6 h-6 transition-colors ${isDarkBg ? 'text-white group-hover:text-ai' : 'text-ink group-hover:text-ai'}`} />
        </button>

        <div className={`hidden md:flex items-center gap-8 text-sm font-medium ${isDarkBg ? 'text-white' : 'text-ink'}`}>
          {[
            { label: 'Features', id: 'features' },
            { label: 'Pricing', id: 'pricing' },
            { label: 'Manifesto', id: 'manifesto' }
          ].map((item) => (
            <a 
              key={item.label} 
              href={`#${item.id}`} 
              onClick={(e) => scrollToSection(e, item.id)}
              className="hover:text-ai transition-colors relative group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-ai transition-all duration-300 group-hover:w-full"></span>
            </a>
          ))}
        </div>

        <button 
          onClick={() => navigate('/auth')}
          className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${isDarkBg ? 'bg-bone text-ink hover:bg-white' : 'bg-ink text-bone hover:bg-ai hover:shadow-[0_0_20px_rgba(99,102,241,0.5)]'}`}
        >
          Start Journaling
        </button>
      </div>
    </div>
  );
};

const InteractiveHero = () => {
  const [state, setState] = useState<'idle' | 'hover' | 'active'>('idle');
  const [transcript, setTranscript] = useState('');
  
  const fullTranscript = "I've been feeling... sort of heavy lately. Like I'm carrying this invisible weight about the launch. It's that old imposter syndrome creeping in again.";

  const handleMicClick = () => {
    setState('active');
    let i = 0;
    const interval = setInterval(() => {
      setTranscript(fullTranscript.slice(0, i));
      i++;
      if (i > fullTranscript.length) clearInterval(interval);
    }, 30);
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center p-6 pt-20 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-[#e0e7ff]/20 transition-opacity duration-1000 ${state === 'active' ? 'opacity-100' : 'opacity-0'}`}></div>

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center">
        
        <div className="relative mb-12 group">
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 ${state === 'idle' ? 'block' : 'hidden'}`}>
             <div className="mic-ring" style={{ animationDelay: '0s' }}></div>
             <div className="mic-ring" style={{ animationDelay: '1s' }}></div>
          </div>

          <button 
            onClick={handleMicClick}
            className={`
              relative w-24 h-24 rounded-full flex items-center justify-center
              transition-all duration-500 z-20
              ${state === 'active' 
                ? 'bg-ai scale-90 shadow-[0_0_40px_rgba(99,102,241,0.6)]' 
                : 'bg-ink hover:scale-110 hover:bg-ink/90 hover:shadow-2xl'
              }
            `}
          >
            {state === 'active' ? (
              <div className="flex gap-1">
                {[1,2,3].map(i => (
                  <div key={i} className="w-1 bg-white animate-bounce" style={{ height: '16px', animationDelay: `${i*0.1}s` }}></div>
                ))}
              </div>
            ) : (
              <Mic className="text-white w-8 h-8 transition-transform duration-300 group-hover:scale-110" />
            )}
          </button>

          <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-6 whitespace-nowrap transition-all duration-500 ${state === 'idle' ? 'opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0' : 'opacity-0'}`}>
            <span className="font-serif italic text-2xl text-ink">"How are you feeling right now?"</span>
          </div>
        </div>

        {state !== 'active' ? (
          <div className="text-center animate-fade-in">
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl leading-tight mb-6">
              Clarity is just a <span className="italic text-human">whisper</span> away.
            </h1>
            <p className="text-lg md:text-xl text-ink/60 max-w-xl mx-auto mb-8 font-light">
              The AI that listens to your messy thoughts and rewrites them into a legacy.
            </p>
            
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-ink/10 bg-white/50 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-human animate-pulse"></div>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/60">10,420 stories preserved today</span>
            </div>
          </div>
        ) : (
          <div className="w-full grid md:grid-cols-2 gap-12 items-center animate-fade-in">
            <div className="p-8 rounded-2xl border border-dashed border-ink/20 min-h-[300px] bg-white/30 backdrop-blur-sm">
              <div className="font-mono text-xs text-ai mb-4 uppercase tracking-wider">Raw Transcription</div>
              <p className="font-mono text-lg leading-relaxed text-ink/70">
                {transcript}<span className="animate-pulse">|</span>
              </p>
            </div>

            <div className={`transition-all duration-1000 delay-500 ${transcript.length > 50 ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
               <div className="bg-white p-8 rounded-2xl shadow-2xl border border-ink/5 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-1 h-full bg-human"></div>
                 <div className="font-serif text-sm italic text-human mb-4">Aurea Entry • Oct 24</div>
                 <h3 className="font-serif text-3xl mb-4">The Weight of Expectation</h3>
                 <p className="text-lg leading-relaxed font-serif text-ink">
                   I realized today that the heaviness I feel isn't failure—it's the physical sensation of growth. The imposter syndrome is simply a reminder that I am pushing into new territory.
                 </p>
               </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

const TransformationScroll = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current) {
        const { top, height } = sectionRef.current.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        let progress = (windowHeight - top) / (height + windowHeight);
        progress = Math.min(Math.max(progress, 0), 1);
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isStage1 = scrollProgress < 0.35;
  const isStage2 = scrollProgress >= 0.35 && scrollProgress < 0.7;
  const isStage3 = scrollProgress >= 0.7;

  return (
    <section ref={sectionRef} className="h-[250vh] relative bg-ink text-bone">
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden">
        
        <h2 className="absolute top-20 font-serif text-3xl md:text-5xl opacity-80 transition-all duration-500 text-center">
          {isStage1 && "Your Messy Voice"}
          {isStage2 && "Becomes Clear Meaning"}
          {isStage3 && "And Lasts Forever"}
        </h2>

        <div className="relative w-full max-w-md h-64 flex items-center justify-center">
          
          <div className={`absolute transition-all duration-700 ${isStage1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <svg width="300" height="100" viewBox="0 0 300 100" className="stroke-human fill-none stroke-2">
              <path d="M0,50 Q20,100 40,50 T80,50 T120,50 T160,80 T200,20 T240,50 T280,50 T320,50" className="animate-pulse" />
            </svg>
            <div className="text-center mt-8 font-mono text-xs text-human">RECORDING...</div>
          </div>

          <div className={`absolute w-full px-10 transition-all duration-700 ${isStage2 ? 'opacity-100 blur-0 translate-y-0' : 'opacity-0 blur-xl translate-y-10'}`}>
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="h-3 bg-ai mb-4 rounded-full opacity-60" 
                style={{ width: `${Math.random() * 40 + 60}%`, transitionDelay: `${i * 100}ms` }}
              ></div>
            ))}
            <div className="text-center mt-8 font-mono text-xs text-ai">REWRITING...</div>
          </div>

          <div className={`absolute transition-all duration-1000 transform ${isStage3 ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-12 scale-75'}`}>
             <div className="book-container">
               <div className="book rotating">
                  <div className="book-cover">
                    <div className="text-center p-4 border border-bone/30 w-[80%] h-[80%] flex flex-col justify-center items-center">
                      <div className="font-serif italic text-2xl">Aurea</div>
                      <div className="w-4 h-4 mt-2 rounded-full bg-bone/20"></div>
                    </div>
                  </div>
                  <div className="book-spine"></div>
                  <div className="book-back"></div>
                  <div className="book-pages-old"></div>
               </div>
             </div>
          </div>

        </div>

        <p className="absolute bottom-32 font-light text-lg opacity-50 max-w-md text-center">
          You speak. Aurea understands. <br/> Your life becomes a library.
        </p>

      </div>
    </section>
  );
};

const BentoGrid = () => {
  return (
    <section id="features" className="py-32 px-6 max-w-7xl mx-auto scroll-mt-20">
      <div className="text-center mb-16">
        <h2 className="font-serif text-5xl md:text-6xl mb-6">The Operating System for Your Soul.</h2>
        <p className="text-lg md:text-xl text-ink/60 max-w-2xl mx-auto font-light">
          Features designed not just to store data, but to understand the <span className="italic text-ink">architecture</span> of your memory.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
        
        <div className="md:col-span-2 row-span-1 md:row-span-2 bg-white rounded-3xl p-8 border border-ink/5 shadow-sm relative overflow-hidden group hover:shadow-xl transition-shadow duration-500">
           <div className="absolute top-0 right-0 p-6 opacity-50 group-hover:opacity-100 transition-opacity">
             <div className="bg-ai/10 text-ai px-3 py-1 rounded-full text-xs font-bold font-mono">ACTIVE REFLECTION</div>
           </div>
           
           <div className="h-full flex flex-col justify-end max-w-md">
             <div className="flex gap-4 mb-6 items-end">
               <div className="w-10 h-10 rounded-full bg-ai flex items-center justify-center shrink-0">
                 <Sparkles className="text-white w-5 h-5" />
               </div>
               <div className="bg-[#f3f4f6] p-4 rounded-2xl rounded-bl-none">
                 <p className="text-sm md:text-base text-ink">You mentioned feeling anxious about the launch. Do you want to unpack that?</p>
               </div>
             </div>
             <div className="flex gap-4 items-end">
                <div className="w-10 h-10 rounded-full bg-ink shrink-0"></div>
                <div className="bg-ink text-bone p-4 rounded-2xl rounded-br-none">
                 <p className="text-sm md:text-base">Yeah, it's mostly about the fear of no one caring...</p>
               </div>
             </div>
             <h3 className="font-serif text-3xl mt-8 group-hover:text-ai transition-colors">Auri asks the deep questions.</h3>
           </div>
        </div>

        <div className="md:col-span-1 row-span-2 bg-[#F9F9F7] rounded-3xl p-8 border border-ink/5 shadow-sm relative overflow-hidden group">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-human to-transparent"></div>
          <div className="absolute left-8 top-8 bottom-8 w-px bg-ink/10"></div>
          
          <div className="relative z-10 space-y-12 mt-12">
            {[
              { year: '2023', title: 'The Startup' },
              { year: '2024', title: 'Finding Love' },
              { year: '2025', title: 'The Move' },
            ].map((item, i) => (
              <div key={i} className="pl-8 relative">
                <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-human ring-4 ring-bone"></div>
                <div className="font-mono text-xs text-ink/50 mb-1">{item.year}</div>
                <div className="font-serif text-xl">{item.title}</div>
              </div>
            ))}
          </div>
          <div className="absolute bottom-8 left-8 right-8">
            <h3 className="font-serif text-2xl">Auto-Chapters</h3>
            <p className="text-sm text-ink/60 mt-2">Your life, organized automatically.</p>
          </div>
        </div>

        <div className="md:col-span-1 bg-ink text-bone rounded-3xl p-8 flex flex-col justify-between group overflow-hidden relative">
          <Fingerprint className="w-12 h-12 text-ink fill-bone opacity-20 group-hover:scale-150 transition-transform duration-700 absolute -right-4 -top-4" />
          <Lock className="w-8 h-8 text-bone" />
          <div>
            <h3 className="font-serif text-2xl mb-2">Encrypted Vault</h3>
            <p className="text-sm text-gray-400">Zero-knowledge privacy. Even we can't read your journal.</p>
          </div>
        </div>

        <div className="md:col-span-2 bg-human text-bone rounded-3xl p-8 flex items-center justify-between relative overflow-hidden group">
           <div className="relative z-10 max-w-xs">
             <div className="flex items-center gap-2 mb-4 opacity-80">
               <Library size={18} />
               <span className="font-mono text-xs font-bold tracking-widest">PHYSICAL EXPORT</span>
             </div>
             <h3 className="font-serif text-4xl mb-4">Print Your Legacy.</h3>
             <p className="opacity-90">Once you hit 365 entries, we bind your year into a premium linen hardcover.</p>
           </div>
           <div className="absolute right-[-20px] bottom-[-40px] w-64 h-80 bg-[#b3563d] rounded-lg rotate-12 shadow-2xl group-hover:rotate-6 transition-transform duration-500"></div>
        </div>

      </div>
    </section>
  );
};

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

const TiltCard = ({ children, className }: TiltCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div 
      className="perspective-1000"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        ref={cardRef}
        className={`tilt-card ${className}`}
        style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}
      >
        {children}
      </div>
    </div>
  );
};

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const prices = {
    reflect: billingCycle === 'monthly' ? 4.99 : 3.99,
    legacy: billingCycle === 'monthly' ? 12.99 : 9.99,
  };

  return (
    <section id="pricing" className="py-32 px-6 max-w-6xl mx-auto scroll-mt-20">
      <div className="text-center mb-16">
        <h2 className="font-serif text-5xl md:text-6xl mb-6">Invest in Your Legacy.</h2>
        <p className="text-lg text-ink/60 max-w-2xl mx-auto mb-10">
          A simple subscription for a lifetime of clarity.
        </p>

        <div className="flex items-center justify-center gap-4 select-none">
          <span className={`text-sm font-medium transition-colors ${billingCycle === 'monthly' ? 'text-ink' : 'text-ink/40'}`}>Monthly</span>
          <button 
            onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
            className="w-14 h-8 rounded-full bg-ink/5 border border-ink/10 relative p-1 transition-colors cursor-pointer hover:bg-ink/10"
          >
            <div className={`w-6 h-6 rounded-full bg-human shadow-sm transition-transform duration-300 ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
          <span className={`text-sm font-medium transition-colors ${billingCycle === 'yearly' ? 'text-ink' : 'text-ink/40'}`}>
            Yearly <span className="text-human text-xs font-bold">(Save 20%)</span>
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 items-start">
        
        <TiltCard className="bg-white rounded-2xl p-8 border border-ink/5 shadow-sm h-full flex flex-col justify-between min-h-[400px]">
          <div className="tilt-content">
             <div className="w-12 h-12 bg-bone rounded-xl flex items-center justify-center mb-6">
               <MessageSquare className="text-ink" />
             </div>
             <h3 className="font-serif text-3xl mb-2">Reflect</h3>
             <div className="text-xl mb-6">${prices.reflect}<span className="text-sm opacity-50">/mo</span></div>
             <ul className="space-y-3 mb-8 text-sm opacity-70">
               <li>• Unlimited Voice Notes</li>
               <li>• Basic AI Reflection</li>
               <li>• PDF Export</li>
             </ul>
          </div>
          <button className="tilt-content w-full py-3 border border-ink rounded-lg hover:bg-ink hover:text-bone transition-colors">Start Daily Habit</button>
        </TiltCard>

        <TiltCard className="bg-white rounded-2xl p-8 border-2 border-human shadow-2xl relative h-full flex flex-col justify-between min-h-[440px] transform md:-translate-y-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-human text-bone px-4 py-1 rounded-full text-xs font-bold tracking-widest shadow-lg">MOST POPULAR</div>
          <div className="tilt-content">
             <div className="w-12 h-12 bg-human/10 rounded-xl flex items-center justify-center mb-6">
               <Library className="text-human" />
             </div>
             <h3 className="font-serif text-3xl mb-2">Legacy</h3>
             <div className="text-xl mb-6">${prices.legacy}<span className="text-sm opacity-50">/mo</span></div>
             <ul className="space-y-3 mb-8 text-sm font-medium">
               <li className="flex gap-2"><Check className="w-4 h-4 text-human" /> Full Lifetime Archive</li>
               <li className="flex gap-2"><Check className="w-4 h-4 text-human" /> Emotional Graph</li>
               <li className="flex gap-2"><Check className="w-4 h-4 text-human" /> Annual Physical Book</li>
             </ul>
          </div>
          <button className="tilt-content w-full py-3 bg-human text-bone rounded-lg shadow-lg hover:bg-[#c66a50] transition-colors">Join Legacy</button>
        </TiltCard>

        <TiltCard className="bg-ink text-bone rounded-2xl p-8 border border-white/10 shadow-xl h-full flex flex-col justify-between min-h-[400px] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
          <div className="tilt-content">
             <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6">
               <Activity className="text-white" />
             </div>
             <h3 className="font-serif text-3xl mb-2">The Sprint</h3>
             <div className="text-xl mb-6">$29.99<span className="text-sm opacity-50">/one-time</span></div>
             <p className="text-sm opacity-70 mb-6 leading-relaxed">
               Commit to 100 days. Get a finished digital book. Perfect for a single project or season of life.
             </p>
          </div>
          <button className="tilt-content w-full py-3 bg-white/10 border border-white/20 backdrop-blur-sm rounded-lg hover:bg-white hover:text-ink transition-colors">Start Sprint</button>
        </TiltCard>

      </div>
    </section>
  );
};

const ManifestoFooter = () => {
  return (
    <footer id="manifesto" className="bg-ink text-bone min-h-screen flex flex-col justify-between p-6 pb-[124px] md:p-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-ai rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-human rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto pt-20">
        <h2 className="font-serif text-5xl md:text-7xl lg:text-9xl leading-[0.9] mb-12 mix-blend-difference">
          We forget the <br/> moments that <br/> <span className="italic text-human">shape us.</span>
        </h2>
        <p className="font-mono text-sm md:text-lg max-w-xl opacity-70 leading-relaxed ml-auto text-right">
          Not because they don't matter—but because we never captured them properly. 
          Aurea is your memory engine. A sanctuary for your mind in a world of noise.
        </p>
      </div>

      <div className="relative z-10 w-full mt-20">
        <button className="w-full py-8 md:py-12 border-t border-b border-bone/20 text-center hover:bg-bone hover:text-ink transition-colors duration-500 group">
          <span className="font-serif text-4xl md:text-6xl italic group-hover:tracking-widest transition-all duration-500">Begin Chapter One</span>
        </button>
        
        <div className="flex flex-col md:flex-row justify-between items-end mt-12 gap-8 font-mono text-xs uppercase tracking-widest opacity-50">
           <div className="flex gap-8">
             <a href="#" className="hover:text-white">Twitter</a>
             <a href="#" className="hover:text-white">Instagram</a>
             <a href="#" className="hover:text-white">Email</a>
           </div>
           <div>
             © 2025 Aurea.ai • San Francisco
           </div>
        </div>
      </div>
    </footer>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen relative selection:bg-human selection:text-white bg-bone text-ink cursor-crosshair">
      <div className="noise-overlay"></div>
      
      <InteractiveHero />
      <TransformationScroll />
      <BentoGrid />
      <Pricing />
      <ManifestoFooter />
      <FloatingDock />
      <LandingMobileDock />
    </div>
  );
};

export default Index;
