import React, { useState, useEffect } from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { user, loading, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && user) {
      navigate('/home');
    }
  }, [user, loading, navigate]);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    
    if (error) {
      toast.error('Failed to sign in with Google. Please try again.');
      console.error('Google sign-in error:', error);
      setIsLoading(false);
    }
    // Note: On success, user will be redirected by OAuth flow
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center relative bg-background">
        <div className="noise-overlay"></div>
        <div className="font-serif text-3xl text-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-background">
      <div className="noise-overlay"></div>

      {/* --- Left Side: Atmosphere (Desktop) --- */}
      <div className="hidden lg:flex w-1/2 relative items-center justify-center overflow-hidden bg-secondary">
        {/* Abstract Light Leaks */}
        <div className="absolute inset-0 bg-secondary/50"></div>
        <div className="light-leak top-[-50%] left-[-20%] bg-orange-100/30"></div>
        <div className="light-leak bottom-[-50%] right-[-20%] bg-indigo-100/20" style={{ animationDelay: '-5s' }}></div>
        
        {/* Paper Texture Overlay for Left Side */}
        <div className="absolute inset-0 opacity-40 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]"></div>

        <div className="relative z-10 max-w-lg px-12 text-center">
          <h2 className="font-serif italic text-5xl text-foreground leading-tight opacity-90 drop-shadow-sm">
            "Everyone has a story. <br /> This is where yours <br /> <span className="text-human">begins.</span>"
          </h2>
        </div>
      </div>

      {/* --- Right Side: Action --- */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 md:p-12 relative z-20">
        
        {/* Back Link */}
        <div className="flex justify-between items-center">
          <Link to="/" className="group flex items-center gap-2 text-sm font-medium text-foreground/40 hover:text-foreground transition-colors">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
          {/* Mobile Logo */}
          <div className="lg:hidden font-serif font-bold text-xl">Aurea.ai</div>
        </div>

        {/* Login Card/Container */}
        <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
          
          {/* Header */}
          <div className="text-center lg:text-left mb-12 animate-fade-in">
            <div className="w-12 h-12 bg-foreground text-background rounded-xl flex items-center justify-center mb-6 mx-auto lg:mx-0 shadow-lg">
              <span className="font-serif italic font-bold text-2xl">A</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl mb-3 text-foreground">
              Welcome Back, <br/> Storyteller.
            </h1>
            <p className="text-foreground/60 text-lg font-light">
              Your private sanctuary for clarity and legacy.
            </p>
          </div>

          {/* Action Area */}
          <div className="space-y-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            
            {/* The Google Button */}
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="auth-google-btn w-full group relative bg-card/60 backdrop-blur-md border border-card shadow-[0_2px_10px_rgba(0,0,0,0.02)] rounded-full py-4 px-6 flex items-center justify-center transition-all duration-300 transform hover:scale-[1.02] hover:bg-card disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="font-mono text-sm text-foreground tracking-wide font-medium">
                  Connecting...
                </span>
              ) : (
                <>
                  <GoogleIcon />
                  <span className="font-mono text-sm text-foreground tracking-wide font-medium">
                    Continue with Google
                  </span>
                </>
              )}
              
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 rounded-full ring-2 ring-ai opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </button>

            {/* Privacy Signal */}
            <div className="flex items-center justify-center lg:justify-start gap-2 text-foreground/40 select-none">
              <Lock size={12} />
              <span className="font-mono text-[10px] uppercase tracking-widest">
                End-to-End Encrypted & Private
              </span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="text-center lg:text-left py-4">
          <div className="text-foreground/30 text-xs flex gap-6 justify-center lg:justify-start">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Auth;
