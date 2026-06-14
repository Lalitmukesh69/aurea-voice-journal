import React, { useState } from 'react';
import { 
  Check, 
  Ticket, 
  Sparkles,
  Book,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';

// --- FAQ Component ---
const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-foreground/10">
      <button 
        className="w-full py-4 flex items-center justify-between text-left hover:bg-foreground/[0.02] px-2 transition-colors rounded-lg"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-foreground font-medium font-serif text-lg">{question}</span>
        {isOpen ? <ChevronUp size={16} className="text-foreground/40" /> : <ChevronDown size={16} className="text-foreground/40" />}
      </button>
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-40 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}
      >
        <p className="text-foreground/60 text-sm leading-relaxed px-2 font-light">
          {answer}
        </p>
      </div>
    </div>
  );
};

const Upgrade = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="min-h-screen relative bg-background overflow-hidden">
      <div className="noise-overlay"></div>
      
      <DashboardSidebar isFocused={false} />
      
      <main className="md:pl-64 min-h-screen relative z-10 overflow-y-auto">
        
        {/* 1. The Header */}
        <header className="pt-16 pb-12 text-center max-w-2xl mx-auto px-6">
          <h1 className="font-serif text-5xl md:text-6xl text-foreground mb-4">Choose Your Legacy.</h1>
          <p className="text-foreground/60 text-lg md:text-xl font-light mb-8">
            Invest in a system that remembers your life, even when you forget.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center bg-card rounded-full p-1 border border-foreground/5 shadow-sm">
             <button 
               onClick={() => setBillingCycle('monthly')}
               className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${billingCycle === 'monthly' ? 'bg-foreground text-background shadow-md' : 'text-foreground/40 hover:text-foreground'}`}
             >
               Monthly
             </button>
             <button 
               onClick={() => setBillingCycle('yearly')}
               className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${billingCycle === 'yearly' ? 'bg-foreground text-background shadow-md' : 'text-foreground/40 hover:text-foreground'}`}
             >
               Yearly <span className="text-human text-[10px] uppercase font-bold">Save 20%</span>
             </button>
          </div>
        </header>

        {/* 2. The Plan Cards */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 pb-24">
          <div className="flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-8">
            
            {/* Card A: Reflect */}
            <div className="pricing-card w-full max-w-sm bg-card/60 backdrop-blur-xl border border-card/50 rounded-2xl p-8 flex flex-col">
              <div className="mb-6">
                <span className="font-mono text-xs uppercase tracking-widest text-foreground/40">Basic</span>
                <h3 className="font-serif text-3xl text-foreground mt-2 mb-1">Reflect</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-light text-foreground">${billingCycle === 'monthly' ? '4.99' : '3.99'}</span>
                  <span className="text-sm text-foreground/40">/mo</span>
                </div>
                <p className="text-sm text-foreground/50 mt-4">For the daily thinker.</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {['7-Day Memory Archive', 'Unlimited Voice Journaling', 'Basic Mood Tracking'].map(feat => (
                  <li key={feat} className="flex items-center gap-3 text-sm text-foreground/70">
                    <Check size={14} className="text-foreground/30" /> {feat}
                  </li>
                ))}
              </ul>

              <button className="w-full py-3 rounded-lg border border-foreground/20 text-foreground font-medium hover:bg-foreground/5 transition-colors">
                Select Reflect
              </button>
            </div>

            {/* Card B: Legacy (Hero) */}
            <div className="pricing-card w-full max-w-sm bg-card rounded-2xl p-8 flex flex-col relative border border-human/20 shadow-[0_20px_40px_rgba(224,122,95,0.15)] z-10 transform lg:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gold text-card px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-1">
                <Sparkles size={10} /> Best for Storytellers
              </div>

              <div className="mb-6 mt-2">
                <span className="font-mono text-xs uppercase tracking-widest text-human">Premium</span>
                <h3 className="font-serif text-4xl text-foreground mt-2 mb-1 italic">Legacy</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-light text-foreground">${billingCycle === 'monthly' ? '12.99' : '9.99'}</span>
                  <span className="text-sm text-foreground/40">/mo</span>
                </div>
                <p className="text-sm text-foreground/50 mt-4">For the story keeper.</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {[
                  'Full Lifetime Archive', 
                  'Emotional Memory Graph', 
                  'Physical Book Export Unlock',
                  'Priority AI Processing'
                ].map(feat => (
                  <li key={feat} className="flex items-center gap-3 text-sm font-medium text-foreground">
                    <div className="w-5 h-5 rounded-full bg-human/10 flex items-center justify-center text-human">
                       <Check size={12} strokeWidth={3} />
                    </div>
                    {feat}
                  </li>
                ))}
              </ul>

              <button className="w-full py-4 rounded-lg bg-human text-card font-bold hover:bg-human/90 transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                Start Legacy Membership
              </button>
            </div>

            {/* Card C: The Sprint */}
            <div className="pricing-card w-full max-w-sm bg-foreground text-background rounded-2xl p-8 flex flex-col relative overflow-hidden">
               {/* Ticket Edges */}
               <div className="ticket-edge"></div>
               <div className="ticket-edge ticket-edge-right"></div>
              
              <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 text-ai mb-2">
                  <Ticket size={16} />
                  <span className="font-mono text-xs uppercase tracking-widest">One-Time</span>
                </div>
                <h3 className="font-serif text-3xl mt-2 mb-1">3-Month Sprint</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-light">$29.99</span>
                  <span className="text-sm opacity-50">/pass</span>
                </div>
                <p className="text-sm opacity-50 mt-4">Build a habit. Finish a book.</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1 relative z-10">
                {['100-Day Challenge Access', 'Digital Book PDF Included', 'No Recurring Subscription'].map(feat => (
                  <li key={feat} className="flex items-center gap-3 text-sm opacity-80">
                    <Check size={14} className="opacity-50" /> {feat}
                  </li>
                ))}
              </ul>

              <button className="relative z-10 w-full py-3 rounded-lg bg-ai text-card font-medium hover:bg-ai/90 transition-colors shadow-lg shadow-indigo-500/20">
                Join the Sprint
              </button>
            </div>

          </div>
        </div>

        {/* 3. Physical Book Teaser */}
        <section className="relative h-[400px] w-full bg-stone-900 flex items-center justify-center overflow-hidden mb-24 group cursor-pointer">
          <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]"></div>
          
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-2/3 bg-stone-800 transform translate-x-12 skew-x-12 opacity-50 group-hover:translate-x-0 transition-transform duration-700"></div>

          <div className="relative z-20 max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
             <div className="flex-1 text-white">
               <h2 className="font-serif text-4xl md:text-5xl italic mb-6">Hold your life in your hands.</h2>
               <p className="text-lg opacity-80 font-light leading-relaxed max-w-md mb-8">
                 Legacy Members unlock the ability to order a printed hardcover of their year. Beautifully bound in linen, made to last generations.
               </p>
               <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest opacity-60">
                 <Book size={14} /> Printing costs separate
               </div>
             </div>
             
             {/* 3D Book Placeholder */}
             <div className="flex-1 h-64 w-full bg-human rounded-md shadow-2xl transform rotate-y-12 rotate-x-6 group-hover:rotate-y-0 group-hover:rotate-x-0 transition-transform duration-700 flex items-center justify-center relative">
                <div className="absolute right-0 h-full w-4 bg-black/20"></div>
                <span className="font-serif text-3xl text-white/90">Alex's 2024</span>
             </div>
          </div>
        </section>

        {/* 4. FAQ Accordion */}
        <section className="max-w-2xl mx-auto px-6 pb-32">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl text-foreground">Peace of Mind</h2>
          </div>
          
          <div className="space-y-2">
            <FAQItem 
              question="Can I export my data?" 
              answer="Absolutely. You can download your entire journal as a JSON file or a formatted PDF at any time, even on the free plan." 
            />
            <FAQItem 
              question="Is my data private?" 
              answer="Your entries are end-to-end encrypted. No one at Aurea, including our engineers, can read your personal entries. You hold the keys." 
            />
            <FAQItem 
              question="What happens if I cancel?" 
              answer="We hold your data securely for 30 days in case you change your mind. After that, you can choose to delete it permanently or export it." 
            />
            <FAQItem 
              question="Does the physical book cost extra?" 
              answer="Yes. The Legacy subscription unlocks the ability to generate the print-ready file and access our artisan print shop. The printing and shipping costs are paid per book." 
            />
          </div>
        </section>

      </main>

      <MobileNavigation />
    </div>
  );
};

export default Upgrade;
