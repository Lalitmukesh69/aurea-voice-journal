import { Session, User } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Tables } from '../lib/types';

export type Profile = Tables<'profiles'>;

// ─── Lazy-load Google Sign-In ────────────────────────────────
// The native module 'RNGoogleSignin' is not available in Expo Go,
// so importing it at the top level crashes the entire module chain.
let GoogleSigninModule: any = null;
let statusCodesModule: any = null;
let googleSigninConfigured = false;

function getGoogleSignin() {
    if (!GoogleSigninModule) {
        try {
            const mod = require('@react-native-google-signin/google-signin');
            GoogleSigninModule = mod.GoogleSignin;
            statusCodesModule = mod.statusCodes;
            if (!googleSigninConfigured) {
                GoogleSigninModule.configure({
                    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
                    offlineAccess: true,
                });
                googleSigninConfigured = true;
            }
        } catch (e) {
            console.warn('Google Sign-In not available:', e);
            return null;
        }
    }
    return GoogleSigninModule;
}

// ─── Context Types ───────────────────────────────────────────

interface AuthContextValue {
    session: Session | null;
    user: User | null;
    profile: Profile | null;
    loading: boolean;
    isAuthenticated: boolean;
    signInWithGoogle: () => Promise<{ data: any; error: Error | null }>;
    sendOtp: (email: string) => Promise<{ data: any; error: Error | null }>;
    verifyOtp: (email: string, token: string) => Promise<{ data: any; error: Error | null }>;
    signOut: () => Promise<{ error: Error | null }>;
    updateProfile: (updates: Partial<Profile>) => Promise<{ data: any; error: any }>;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    // Listen for auth state changes
    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                fetchProfile(session.user.id);
            } else {
                setLoading(false);
            }
        });

        // Subscribe to auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setSession(session);
                setUser(session?.user ?? null);
                if (session?.user) {
                    await fetchProfile(session.user.id);
                } else {
                    setProfile(null);
                    setLoading(false);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (error && error.code !== 'PGRST116') {
                console.error('Error fetching profile:', error);
            }
            setProfile(data);
        } catch (err) {
            console.error('Profile fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Native Google Sign-In using @react-native-google-signin/google-signin
     * Gets an ID token from Google and passes it to Supabase via signInWithIdToken.
     */
    const signInWithGoogle = useCallback(async () => {
        try {
            const GoogleSignin = getGoogleSignin();
            if (!GoogleSignin) {
                return { data: null, error: new Error('Google Sign-In is not available on this device') };
            }

            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const signInResult = await GoogleSignin.signIn();
            const idToken = signInResult.data?.idToken;

            if (!idToken) {
                throw new Error('No ID token returned from Google Sign-In');
            }

            const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: idToken,
            });

            if (error) throw error;
            return { data, error: null };
        } catch (error: any) {
            if (statusCodesModule && error.code === statusCodesModule.SIGN_IN_CANCELLED) {
                // User cancelled — not a real error, return silently
                return { data: null, error: null };
            } else if (statusCodesModule && error.code === statusCodesModule.IN_PROGRESS) {
                return { data: null, error: new Error('Sign-in already in progress') };
            } else if (statusCodesModule && error.code === statusCodesModule.PLAY_SERVICES_NOT_AVAILABLE) {
                return { data: null, error: new Error('Google Play Services not available') };
            }

            console.error('Google sign-in error:', error);
            return { data: null, error };
        }
    }, []);

    /**
     * Send OTP to email (passwordless sign-in).
     * Uses the Supabase client — auto-creates account if user doesn't exist.
     */
    const sendOtp = useCallback(async (email: string) => {
        try {
            console.log('[Auth] Sending OTP to:', email.trim());
            const { data, error } = await supabase.auth.signInWithOtp({
                email: email.trim(),
                options: {
                    shouldCreateUser: true,
                },
            });

            if (error) throw error;
            console.log('[Auth] OTP sent successfully');
            return { data, error: null };
        } catch (error: any) {
            console.error('[Auth] Send OTP error:', error);
            return { data: null, error };
        }
    }, []);

    /**
     * Verify OTP code entered by the user.
     * Uses type: 'email' as specified by Supabase for signInWithOtp flow.
     * This single type handles both new and existing users.
     */
    const verifyOtp = useCallback(async (email: string, token: string) => {
        try {
            const { data, error } = await supabase.auth.verifyOtp({
                email: email.trim(),
                token,
                type: 'email',
            });

            if (error) throw error;
            return { data, error: null };
        } catch (error: any) {
            console.error('Verify OTP error:', error);
            return { data: null, error };
        }
    }, []);

    const signOut = useCallback(async () => {
        try {
            // Sign out from Google as well (if signed in via Google)
            try {
                const GoogleSignin = getGoogleSignin();
                if (GoogleSignin) await GoogleSignin.signOut();
            } catch {
                // Ignore — user might not have signed in with Google
            }

            const { error } = await supabase.auth.signOut();
            if (!error) {
                setSession(null);
                setUser(null);
                setProfile(null);
            }
            return { error: error as Error | null };
        } catch (error: any) {
            return { error };
        }
    }, []);

    const updateProfile = useCallback(async (updates: Partial<Profile>) => {
        if (!user) return { data: null, error: new Error('No user logged in') };

        const { data, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('user_id', user.id)
            .select()
            .single();

        if (!error && data) {
            setProfile(data);
        }
        return { data, error };
    }, [user]);

    const refreshProfile = useCallback(async () => {
        if (user) {
            await fetchProfile(user.id);
        }
    }, [user]);

    const value: AuthContextValue = {
        session,
        user,
        profile,
        loading,
        isAuthenticated: !!session,
        signInWithGoogle,
        sendOtp,
        verifyOtp,
        signOut,
        updateProfile,
        refreshProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// ─── Hook ────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
