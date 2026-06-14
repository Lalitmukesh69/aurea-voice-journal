import React, { useState, useRef, useEffect } from 'react';
import { Lock, Unlock, AlertTriangle, X, RefreshCw, Key } from 'lucide-react';
import { useEncryption } from '@/contexts/EncryptionContext';
import { clearStoredKey } from '@/lib/crypto';
import { toast } from 'sonner';

interface UnlockVaultModalProps {
  open: boolean;
  onUnlocked?: () => void;
}

// Security: Max attempts before lockout
const MAX_ATTEMPTS = 5;
const BASE_LOCKOUT_SECONDS = 30;

// Session storage keys for attempt tracking
const ATTEMPTS_KEY = 'vault_attempts';
const LOCKOUT_UNTIL_KEY = 'vault_lockout_until';

export function UnlockVaultModal({ open, onUnlocked }: UnlockVaultModalProps) {
  const { unlockVault, isUnlocked } = useEncryption();
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [showReset, setShowReset] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Load attempt state from session storage on mount
  useEffect(() => {
    const storedAttempts = sessionStorage.getItem(ATTEMPTS_KEY);
    const storedLockout = sessionStorage.getItem(LOCKOUT_UNTIL_KEY);
    
    if (storedAttempts) {
      setAttempts(parseInt(storedAttempts, 10));
    }
    
    if (storedLockout) {
      const lockoutTime = parseInt(storedLockout, 10);
      if (lockoutTime > Date.now()) {
        setLockoutUntil(lockoutTime);
      } else {
        sessionStorage.removeItem(LOCKOUT_UNTIL_KEY);
      }
    }
  }, []);

  // Auto-focus first input
  useEffect(() => {
    if (open && !showReset && inputsRef.current[0]) {
      setTimeout(() => {
        inputsRef.current[0]?.focus();
      }, 100);
    }
  }, [open, showReset]);

  // Countdown timer for lockout
  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutRemaining(0);
      return;
    }

    const updateRemaining = () => {
      const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockoutRemaining(remaining);
      
      if (remaining === 0) {
        setLockoutUntil(null);
        sessionStorage.removeItem(LOCKOUT_UNTIL_KEY);
      }
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  const isLockedOut = lockoutRemaining > 0;

  const handleChange = (index: number, value: string) => {
    if (isLockedOut || isLoading || status === 'success') return;
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setStatus('idle');

    // Auto-advance
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }

    // Auto-submit when complete
    if (value && index === 5 && newPin.every(d => d !== '')) {
      handleUnlock(newPin.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (isLockedOut || isLoading || status === 'success') return;
    
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleUnlock = async (pinValue: string) => {
    if (isLockedOut) return;
    
    setIsLoading(true);

    try {
      const success = await unlockVault(pinValue);
      
      if (success) {
        setStatus('success');
        setAttempts(0);
        sessionStorage.removeItem(ATTEMPTS_KEY);
        sessionStorage.removeItem(LOCKOUT_UNTIL_KEY);
        
        toast.success('Vault unlocked');
        
        setTimeout(() => {
          onUnlocked?.();
        }, 800);
      } else {
        setStatus('error');
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        sessionStorage.setItem(ATTEMPTS_KEY, newAttempts.toString());
        
        if (newAttempts >= MAX_ATTEMPTS) {
          const lockoutCount = Math.floor(newAttempts / MAX_ATTEMPTS);
          const lockoutSeconds = BASE_LOCKOUT_SECONDS * Math.pow(2, lockoutCount - 1);
          const lockoutTime = Date.now() + (lockoutSeconds * 1000);
          
          setLockoutUntil(lockoutTime);
          sessionStorage.setItem(LOCKOUT_UNTIL_KEY, lockoutTime.toString());
          
          await clearStoredKey();
          toast.error('Vault temporarily locked due to failed attempts');
        }
        
        setTimeout(() => {
          setPin(['', '', '', '', '', '']);
          setStatus('idle');
          inputsRef.current[0]?.focus();
        }, 500);
      }
    } catch (err) {
      setStatus('error');
      setTimeout(() => {
        setPin(['', '', '', '', '', '']);
        setStatus('idle');
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return `${secs}s`;
  };

  // Don't render if already unlocked or not open
  if (isUnlocked || !open) return null;

  const getStatusText = () => {
    if (isLockedOut) return 'Vault Locked';
    if (status === 'success') return 'Access Granted.';
    if (status === 'error') return 'Incorrect Key.';
    return 'Enter Your Key';
  };

  const getSubtext = () => {
    if (isLockedOut) return `Please wait ${formatTime(lockoutRemaining)} before trying again.`;
    if (status === 'success') return 'Decryption complete';
    return 'Decrypting local vault...';
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop with blur */}
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-xl" />
      
      {/* Vault Card */}
      <div 
        className={`relative bg-background w-full max-w-[420px] mx-4 rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
          status === 'success' ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
        }`}
        style={{
          boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)'
        }}
      >
        {/* Noise texture overlay */}
        <div 
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />

        <div className="relative p-8">
          {/* Header */}
          <div className="text-center mb-8">
            {/* Lock Icon */}
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6 transition-all duration-300 ${
              isLockedOut 
                ? 'bg-destructive text-destructive-foreground' 
                : status === 'success'
                  ? 'bg-green-500 text-white'
                  : 'bg-foreground text-background'
            }`}>
              {status === 'success' ? (
                <Unlock size={24} className="animate-bounce" />
              ) : (
                <Lock size={24} />
              )}
            </div>

            {/* Title */}
            <h2 className="font-serif text-3xl text-foreground mb-2">
              {getStatusText()}
            </h2>

            {/* Subtitle */}
            <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
              {getSubtext()}
            </p>
          </div>

          {/* PIN Input Field */}
          <div className="flex justify-center gap-3 mb-8">
            {pin.map((digit, i) => (
              <input
                key={i}
                ref={el => inputsRef.current[i] = el}
                type="password"
                inputMode="numeric"
                maxLength={1}
                disabled={isLoading || status === 'success' || isLockedOut}
                className={`
                  w-12 h-16 bg-transparent border-b-2 text-center text-3xl font-mono outline-none
                  transition-all duration-200
                  ${digit ? 'border-b-foreground' : 'border-b-border'}
                  ${status === 'error' ? 'border-b-destructive text-destructive animate-shake' : ''}
                  ${status === 'success' ? 'border-b-green-500 text-green-500' : ''}
                  ${isLockedOut ? 'opacity-30 cursor-not-allowed' : ''}
                  focus:border-b-primary focus:-translate-y-0.5
                  disabled:opacity-50
                `}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
              />
            ))}
          </div>

          {/* Attempt indicator */}
          {attempts > 0 && attempts < MAX_ATTEMPTS && !isLockedOut && !status && (
            <div className="flex justify-center gap-1 mb-6">
              {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i < attempts ? 'bg-destructive' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Forgot PIN Path */}
          <div className="text-center">
            <button
              onClick={() => setShowReset(true)}
              className="font-mono text-[10px] text-foreground/40 hover:text-foreground uppercase tracking-widest transition-colors inline-flex items-center justify-center gap-2"
            >
              <Key size={10} />
              I lost my key
            </button>
          </div>
        </div>

        {/* Reset Modal Overlay */}
        <div 
          className={`absolute inset-0 bg-background z-20 flex flex-col p-8 transition-all duration-300 ${
            showReset ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none translate-y-5'
          }`}
        >
          {/* Close button */}
          <div className="flex justify-end mb-4">
            <button 
              onClick={() => setShowReset(false)} 
              className="text-foreground/40 hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center text-center">
            {/* Warning Icon */}
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
              <AlertTriangle size={28} className="text-destructive" />
            </div>

            <h3 className="font-serif text-2xl text-foreground mb-4">
              Reset Vault Key?
            </h3>

            <p className="font-mono text-xs text-muted-foreground leading-relaxed max-w-xs mb-8">
              This action is <span className="text-destructive font-medium">permanent</span>. 
              Resetting your key will erase all locally encrypted entries on this device to protect your privacy.
            </p>

            <button 
              className="flex items-center justify-center gap-2 w-full py-4 bg-destructive text-destructive-foreground rounded-xl font-mono text-sm uppercase tracking-wider hover:bg-destructive/90 transition-colors"
            >
              <RefreshCw size={16} />
              Erase & Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
