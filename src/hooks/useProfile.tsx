import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface Profile {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean | null;
  auri_persona: string | null;
  writing_style: string | null;
  writing_complexity: number | null;
  writing_readability: number | null;
  shipping_address_line1: string | null;
  shipping_city: string | null;
  shipping_zip: string | null;
  shipping_country: string | null;
  intentions: string[] | null;
  created_at: string;
  updated_at: string;
}

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      // If the profile row doesn't exist yet, create it (idempotent).
      // Without this, onboarding + encryption setup updates can silently update 0 rows,
      // making users repeat onboarding after refresh.
      if (!data) {
        const { error: upsertError } = await supabase
          .from('profiles')
          .upsert(
            {
              user_id: user.id,
              email: user.email ?? null,
              full_name:
                (user.user_metadata?.full_name as string | undefined) ??
                (user.user_metadata?.name as string | undefined) ??
                null,
              avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
            },
            { onConflict: 'user_id' }
          );

        if (upsertError) throw upsertError;

        const { data: created, error: refetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (refetchError) throw refetchError;
        setProfile(created as Profile);
        return;
      }

      setProfile(data as Profile);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return { error: new Error('Not authenticated') };

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;
      await fetchProfile();
      return { error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { error };
    }
  };

  // If profile is missing OR onboarding flag is false, user must complete onboarding.
  const needsOnboarding = !loading && !!user && (!profile || !profile.onboarding_completed);

  return {
    profile,
    loading,
    updateProfile,
    needsOnboarding,
    refetch: fetchProfile
  };
};
