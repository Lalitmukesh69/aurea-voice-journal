import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Lock, 
  ArrowRight, 
  Flower, 
  Coffee, 
  Book, 
  Activity, 
  AlertTriangle,
  Feather,
  Type,
  AlignLeft,
  MapPin,
  Truck
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useEncryption } from '@/contexts/EncryptionContext';
import { toast } from 'sonner';

interface OnboardingData {
  pin: string;
  persona: string;
  writingStyle: string;
  complexity: number;
  readability: number;
  address: {
    line1: string;
    city: string;
    zip: string;
    country: string;
  };
  intentions: string[];
}

// --- Step 1: The Vault (Encryption) ---
const StepVault = ({ onNext }: { onNext: (pin: string) => void }) => {
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    // Auto-advance
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const isComplete = pin.every(d => d !== '');

  return (
    <div className="animate-fade-in">
      <div className="flex justify-center mb-8">
        <div className="w-16 h-16 bg-foreground rounded-full flex items-center justify-center text-background shadow-xl">
          <Lock size={24} />
        </div>
      </div>
      
      <h2 className="font-serif text-4xl text-center mb-2 text-foreground">Secure Your Legacy.</h2>
      <p className="text-center text-foreground/60 mb-10 max-w-sm mx-auto font-light text-sm">
        We use military-grade encryption. Only you hold the key.
      </p>

      <div className="flex justify-center gap-2 mb-10">
        {pin.map((digit, i) => (
          <input
            key={i}
            ref={el => inputsRef.current[i] = el}
            type="password"
            maxLength={1}
            className={`w-12 h-16 text-2xl text-center border-none border-b-2 bg-transparent outline-none transition-all font-mono
              ${digit ? 'border-b-foreground' : 'border-b-border'}
              focus:border-b-accent focus:-translate-y-0.5`}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            autoFocus={i === 0}
          />
        ))}
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8 flex gap-3 items-start">
        <AlertTriangle className="text-yellow-600 shrink-0 mt-0.5" size={16} />
        <p className="text-xs text-yellow-800 leading-relaxed font-mono">
          <strong>WARNING:</strong> If you lose this PIN, we cannot recover your entries. We do not store this key on our servers.
        </p>
      </div>

      <button
        onClick={() => onNext(pin.join(''))}
        disabled={!isComplete}
        className={`w-full py-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2
          ${isComplete 
            ? 'bg-foreground text-background hover:bg-foreground/90 shadow-lg cursor-pointer' 
            : 'bg-muted text-foreground/40 cursor-not-allowed'
          }
        `}
      >
        Set My Key <ArrowRight size={18} />
      </button>
    </div>
  );
};

// --- Step 2: The Companion (Personality) ---
const StepPersonality = ({ onNext }: { onNext: (persona: string) => void }) => {
  const [selected, setSelected] = useState<string | null>(null);

  const personas = [
    { id: 'therapist', icon: Flower, title: 'The Therapist', desc: 'Warm, empathetic, deep.' },
    { id: 'stoic', icon: Activity, title: 'The Stoic', desc: 'Brief, grounding, clear.' },
    { id: 'friend', icon: Coffee, title: 'The Friend', desc: 'Casual, conversational.' },
    { id: 'archivist', icon: Book, title: 'The Archivist', desc: 'Minimalist, structural.' },
  ];

  return (
    <div className="animate-fade-in">
      <h2 className="font-serif text-4xl text-center mb-2 text-foreground">Meet Auri.</h2>
      <p className="text-center text-foreground/60 mb-8 font-light text-sm">
        How should Auri speak <strong>to</strong> you?
      </p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {personas.map((p) => (
          <div 
            key={p.id}
            onClick={() => setSelected(p.id)}
            className={`p-4 rounded-xl border cursor-pointer transition-all
              ${selected === p.id 
                ? 'border-human bg-human/5 shadow-md -translate-y-1' 
                : 'border-border bg-card hover:-translate-y-1 hover:border-human/50'
              }`}
          >
            <div className={`flex items-center gap-2 mb-2 ${selected === p.id ? 'text-human' : 'text-foreground/40'}`}>
              <p.icon size={18} />
              <span className="font-serif text-lg text-foreground">{p.title}</span>
            </div>
            <p className="text-xs text-foreground/60 leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-foreground/5 p-4 rounded-lg mb-8 text-center min-h-[60px] flex items-center justify-center">
        {selected ? (
          <p className="font-serif italic text-foreground text-sm animate-fade-in">
            "Hello, I'm ready to listen."
          </p>
        ) : (
          <p className="font-mono text-xs text-foreground/30">Select a persona to hear a preview.</p>
        )}
      </div>

      <button
        onClick={() => selected && onNext(selected)}
        disabled={!selected}
        className={`w-full py-4 rounded-xl font-medium transition-all
          ${selected 
            ? 'bg-foreground text-background hover:bg-foreground/90 shadow-lg cursor-pointer' 
            : 'bg-muted text-foreground/40 cursor-not-allowed'
          }
        `}
      >
        Continue
      </button>
    </div>
  );
};

// --- Step 3: The Ghostwriter (Writing Style) ---
const StepGhostwriter = ({ onNext }: { onNext: (style: string, complexity: number, readability: number) => void }) => {
  const [style, setStyle] = useState('natural');
  const [complexity, setComplexity] = useState(1);
  const [readability, setReadability] = useState(1);

  const getPreviewText = () => {
    let text = "";
    
    if (style === 'direct') {
      if (complexity === 0) text = "It rained hard.";
      else if (complexity === 1) text = "It rained heavily outside.";
      else text = "Precipitation fell with significant intensity.";
    } 
    else if (style === 'natural') {
      if (complexity === 0) text = "Rain hit the window.";
      else if (complexity === 1) text = "The rain fell hard against the window.";
      else text = "Rainfall drummed persistently against the pane.";
    } 
    else { 
      if (complexity === 0) text = "The sky cried on the glass.";
      else if (complexity === 1) text = "A torrential downpour battered the glass pane.";
      else text = "The heavens opened, unleashing a deluge that besieged the fragile glass.";
    }

    if (readability === 0) {
      return text.split(',')[0] + "."; 
    } else if (readability === 2) {
      return text + " The sound was deafening, filling the room with a cold, grey echo.";
    }
    
    return text;
  };

  const getComplexityLabel = (val: number) => ['Accessible', 'Standard', 'Advanced'][val];
  const getReadabilityLabel = (val: number) => ['Punchy', 'Balanced', 'Flowing'][val];

  return (
    <div className="animate-fade-in">
      <h2 className="font-serif text-4xl text-center mb-2 text-foreground">Define Your Voice.</h2>
      <p className="text-center text-foreground/60 mb-6 font-light text-sm">
        How should Aurea rewrite your raw thoughts?
      </p>

      <div className="bg-human/5 border border-human/30 p-6 rounded-xl mb-8 min-h-[120px] flex items-center justify-center text-center shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-human text-background text-[9px] px-2 py-1 rounded-bl-lg font-mono uppercase tracking-widest">
          Live Preview
        </div>
        <p className="font-serif text-xl text-foreground leading-relaxed transition-all duration-300">
          "{getPreviewText()}"
        </p>
      </div>

      <div className="space-y-6 mb-10">
        <div>
          <label className="font-mono text-[10px] uppercase tracking-widest text-foreground/40 mb-2 block flex items-center gap-2">
            <Feather size={12} /> Tone Style
          </label>
          <div className="flex bg-muted/50 p-1 rounded-lg">
            {['direct', 'natural', 'literary'].map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-all capitalize
                  ${style === s ? 'bg-card text-foreground shadow-sm' : 'text-foreground/50 hover:text-foreground'}
                `}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-foreground/40 flex items-center gap-1">
                <Type size={10} /> Difficulty
              </label>
            </div>
            <div className="relative">
              <input 
                type="range" 
                min="0" 
                max="2" 
                step="1" 
                value={complexity} 
                onChange={(e) => setComplexity(parseInt(e.target.value))}
                className="w-full accent-foreground"
              />
              <div className="flex justify-between mt-2">
                <span className="font-mono text-[9px] text-foreground/40">Easy</span>
                <span className="font-mono text-[9px] text-human font-bold">{getComplexityLabel(complexity)}</span>
                <span className="font-mono text-[9px] text-foreground/40">Hard</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-foreground/40 flex items-center gap-1">
                <AlignLeft size={10} /> Flow
              </label>
            </div>
            <div className="relative">
              <input 
                type="range" 
                min="0" 
                max="2" 
                step="1" 
                value={readability} 
                onChange={(e) => setReadability(parseInt(e.target.value))}
                className="w-full accent-foreground"
              />
              <div className="flex justify-between mt-2">
                <span className="font-mono text-[9px] text-foreground/40">Short</span>
                <span className="font-mono text-[9px] text-human font-bold">{getReadabilityLabel(readability)}</span>
                <span className="font-mono text-[9px] text-foreground/40">Long</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => onNext(style, complexity, readability)}
        className="w-full py-4 bg-foreground text-background rounded-xl font-medium hover:bg-foreground/90 shadow-lg transition-all"
      >
        Save Voice
      </button>
    </div>
  );
};

// --- Step 4: Shipping Address ---
const StepAddress = ({ onNext }: { onNext: (address: { line1: string; city: string; zip: string; country: string }) => void }) => {
  const [formData, setFormData] = useState({
    line1: '',
    city: '',
    zip: '',
    country: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const isFilled = Object.values(formData).every(val => val.length > 2);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-center mb-6">
        <div className="w-12 h-12 bg-human/10 border border-human/30 rounded-full flex items-center justify-center text-human">
          <Truck size={20} />
        </div>
      </div>

      <h2 className="font-serif text-4xl text-center mb-2 text-foreground">Future Shipping.</h2>
      <p className="text-center text-foreground/60 mb-8 font-light text-sm max-w-sm mx-auto">
        Where should we send your physical Legacy Book once it's complete?
      </p>

      <div className="space-y-4 mb-10">
        <input 
          name="line1"
          placeholder="Address Line 1"
          className="w-full py-3 border-none border-b border-border bg-transparent font-sans text-base text-foreground outline-none transition-colors focus:border-b-accent placeholder:text-foreground/30"
          value={formData.line1}
          onChange={handleChange}
        />
        <div className="grid grid-cols-2 gap-6">
          <input 
            name="city"
            placeholder="City"
            className="w-full py-3 border-none border-b border-border bg-transparent font-sans text-base text-foreground outline-none transition-colors focus:border-b-accent placeholder:text-foreground/30"
            value={formData.city}
            onChange={handleChange}
          />
          <input 
            name="zip"
            placeholder="Postal Code"
            className="w-full py-3 border-none border-b border-border bg-transparent font-sans text-base text-foreground outline-none transition-colors focus:border-b-accent placeholder:text-foreground/30"
            value={formData.zip}
            onChange={handleChange}
          />
        </div>
        <input 
          name="country"
          placeholder="Country"
          className="w-full py-3 border-none border-b border-border bg-transparent font-sans text-base text-foreground outline-none transition-colors focus:border-b-accent placeholder:text-foreground/30"
          value={formData.country}
          onChange={handleChange}
        />
      </div>

      <p className="text-center text-[10px] text-foreground/40 mb-6 flex items-center justify-center gap-1">
        <MapPin size={10} /> You can update this later in Settings.
      </p>

      <button
        onClick={() => onNext(formData)}
        className={`w-full py-4 rounded-xl font-medium transition-all
          ${isFilled 
            ? 'bg-foreground text-background hover:bg-foreground/90 shadow-lg cursor-pointer' 
            : 'bg-transparent border border-foreground/20 text-foreground hover:bg-foreground/5'
          }
        `}
      >
        {isFilled ? 'Continue' : 'Skip for Now'}
      </button>
    </div>
  );
};

// --- Step 5: The Intention (Goals) ---
const StepIntention = ({ onNext }: { onNext: (tags: string[]) => void }) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const tags = [
    "Reducing Anxiety",
    "Preserving Memories",
    "Clarifying Thoughts",
    "Healing Trauma",
    "Just Venting",
    "Creative Ideas",
    "Daily Gratitude"
  ];

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="font-serif text-4xl text-center mb-2 text-foreground">Why are you here?</h2>
      <p className="text-center text-foreground/60 mb-10 font-light text-sm">
        This helps us structure your Life Chapters.
      </p>

      <div className="flex flex-wrap justify-center gap-3 mb-12">
        {tags.map(tag => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            className={`px-5 py-2.5 rounded-full text-sm border transition-colors
              ${selectedTags.includes(tag) 
                ? 'bg-foreground text-background border-foreground' 
                : 'bg-card border-border text-foreground/70 hover:border-foreground/20'
              }
            `}
          >
            {tag}
          </button>
        ))}
      </div>

      <button
        onClick={() => onNext(selectedTags)}
        disabled={selectedTags.length === 0}
        className={`w-full py-4 rounded-xl font-medium transition-all
          ${selectedTags.length > 0 
            ? 'bg-foreground text-background hover:bg-foreground/90 shadow-lg cursor-pointer' 
            : 'bg-muted text-foreground/40 cursor-not-allowed'
          }
        `}
      >
        Finalize Setup
      </button>
    </div>
  );
};

// --- Step 6: Loading (Generation) ---
const StepLoading = ({ onFinish }: { onFinish: () => void }) => {
  const [status, setStatus] = useState("Encrypting Vault...");

  useEffect(() => {
    const t1 = setTimeout(() => setStatus("Tuning AI Model..."), 1500);
    const t2 = setTimeout(() => setStatus("Opening Journal..."), 3000);
    const t3 = setTimeout(onFinish, 4500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onFinish]);

  return (
    <div className="animate-fade-in flex flex-col items-center justify-center py-20">
      <div className="relative mb-8">
        <div className="w-16 h-16 rounded-full border-4 border-muted"></div>
        <div className="absolute top-0 left-0 w-16 h-16 rounded-full border-4 border-human border-t-transparent animate-spin"></div>
      </div>
      <h3 className="font-mono text-sm uppercase tracking-widest text-foreground animate-pulse">
        {status}
      </h3>
    </div>
  );
};

// --- Main Flow Component ---
const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    pin: '',
    persona: '',
    writingStyle: 'natural',
    complexity: 1,
    readability: 1,
    address: { line1: '', city: '', zip: '', country: '' },
    intentions: []
  });
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setupEncryption } = useEncryption();
  const totalSteps = 6;

  const saveOnboardingData = async () => {
    if (!user) return;

    try {
      // Setup E2EE with the user's PIN
      const encryptionSuccess = await setupEncryption(data.pin);
      if (!encryptionSuccess) {
        toast.error('Failed to setup encryption');
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .upsert(
          {
            user_id: user.id,
            onboarding_completed: true,
            // Note: We no longer store the raw PIN, encryption is handled by setupEncryption
            auri_persona: data.persona,
            writing_style: data.writingStyle,
            writing_complexity: data.complexity,
            writing_readability: data.readability,
            shipping_address_line1: data.address.line1 || null,
            shipping_city: data.address.city || null,
            shipping_zip: data.address.zip || null,
            shipping_country: data.address.country || null,
            intentions: data.intentions,
          },
          { onConflict: 'user_id' }
        );

      if (error) throw error;
      toast.success('Welcome to your journey!');
      navigate('/home');
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      toast.error('Failed to save preferences');
    }
  };

  const handleStepComplete = {
    vault: (pin: string) => {
      setData(prev => ({ ...prev, pin }));
      setStep(2);
    },
    personality: (persona: string) => {
      setData(prev => ({ ...prev, persona }));
      setStep(3);
    },
    ghostwriter: (style: string, complexity: number, readability: number) => {
      setData(prev => ({ ...prev, writingStyle: style, complexity, readability }));
      setStep(4);
    },
    address: (address: { line1: string; city: string; zip: string; country: string }) => {
      setData(prev => ({ ...prev, address }));
      setStep(5);
    },
    intention: (intentions: string[]) => {
      setData(prev => ({ ...prev, intentions }));
      setStep(6);
    }
  };

  return (
    <div className="min-h-screen relative bg-foreground/20 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="noise-overlay"></div>
      
      {/* Background Image */}
      <div className="fixed inset-0 -z-10 bg-[url('https://images.unsplash.com/photo-1519681393798-3828fb4090bb?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-30 blur-xl"></div>
      
      {/* The Focus Card */}
      <div className="bg-background w-full max-w-[550px] rounded-[24px] shadow-2xl p-8 md:p-12 relative overflow-hidden transition-all duration-500">
        
        {/* Progress Bar */}
        {step < totalSteps && (
          <div className="absolute top-0 left-0 w-full h-1 bg-muted">
            <div 
              className="h-full bg-human transition-all duration-500 ease-out" 
              style={{ width: `${(step / (totalSteps - 1)) * 100}%` }} 
            ></div>
          </div>
        )}

        <div className="relative z-10 min-h-[480px] flex flex-col justify-center">
          {step === 1 && <StepVault onNext={handleStepComplete.vault} />}
          {step === 2 && <StepPersonality onNext={handleStepComplete.personality} />}
          {step === 3 && <StepGhostwriter onNext={handleStepComplete.ghostwriter} />}
          {step === 4 && <StepAddress onNext={handleStepComplete.address} />}
          {step === 5 && <StepIntention onNext={handleStepComplete.intention} />}
          {step === 6 && <StepLoading onFinish={saveOnboardingData} />}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
