import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PlanTier {
  id: string;
  name: string;
  display_name: string;
  tier: 'free' | 'reflect' | 'legacy' | 'sprint';
  monthly_price: number;
  yearly_price: number;
  one_time_price: number | null;
  features: string[];
  is_active: boolean;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_tier_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'expired';
  billing_cycle: 'monthly' | 'yearly' | 'one_time';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  plan_tier?: PlanTier;
}

export interface PaymentHistory {
  id: string;
  user_id: string;
  subscription_id: string | null;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  created_at: string;
}

export const useSubscription = () => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [planTiers, setPlanTiers] = useState<PlanTier[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPlanTiers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('plan_tiers')
        .select('*')
        .eq('is_active', true)
        .order('monthly_price', { ascending: true });

      if (error) throw error;
      
      // Parse features from JSONB
      const tiers = (data || []).map(tier => ({
        ...tier,
        features: Array.isArray(tier.features) ? tier.features : JSON.parse(tier.features as string || '[]')
      }));
      
      setPlanTiers(tiers as PlanTier[]);
    } catch (error) {
      console.error('Error fetching plan tiers:', error);
    }
  }, []);

  const fetchSubscription = useCallback(async () => {
    if (!user) {
      setSubscription(null);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select(`
          *,
          plan_tier:plan_tiers(*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        const sub = {
          ...data,
          plan_tier: data.plan_tier ? {
            ...data.plan_tier,
            features: Array.isArray(data.plan_tier.features) 
              ? data.plan_tier.features 
              : JSON.parse(data.plan_tier.features as string || '[]')
          } : undefined
        };
        setSubscription(sub as Subscription);
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  }, [user]);

  const fetchPaymentHistory = useCallback(async () => {
    if (!user) {
      setPaymentHistory([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('payment_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setPaymentHistory((data || []) as PaymentHistory[]);
    } catch (error) {
      console.error('Error fetching payment history:', error);
    }
  }, [user]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchPlanTiers(),
        fetchSubscription(),
        fetchPaymentHistory()
      ]);
      setLoading(false);
    };

    loadData();
  }, [fetchPlanTiers, fetchSubscription, fetchPaymentHistory]);

  const getCurrentPlan = (): PlanTier | null => {
    if (!subscription?.plan_tier) {
      // Return free tier as default
      return planTiers.find(t => t.tier === 'free') || null;
    }
    return subscription.plan_tier;
  };

  const isSubscribed = (tier: 'reflect' | 'legacy' | 'sprint'): boolean => {
    return subscription?.plan_tier?.tier === tier && subscription.status === 'active';
  };

  const hasFeature = (feature: string): boolean => {
    const currentPlan = getCurrentPlan();
    if (!currentPlan) return false;
    return currentPlan.features.includes(feature);
  };

  return {
    subscription,
    planTiers,
    paymentHistory,
    loading,
    getCurrentPlan,
    isSubscribed,
    hasFeature,
    refetch: async () => {
      await Promise.all([fetchSubscription(), fetchPaymentHistory()]);
    }
  };
};
