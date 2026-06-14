import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEncryption } from '@/contexts/EncryptionContext';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { UnlockVaultModal } from './UnlockVaultModal';
import FullPageLoader from './FullPageLoader';

interface ProtectedVaultProps {
  children: React.ReactNode;
}

/**
 * ProtectedVault Component
 * 
 * Wraps authenticated pages to ensure:
 * 1. User has completed onboarding (redirects to /onboarding if not)
 * 2. E2EE vault is unlocked (shows unlock modal if needed)
 * 
 * This is critical for the security model - entries cannot be decrypted
 * without the vault being unlocked.
 */
export function ProtectedVault({ children }: ProtectedVaultProps) {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isUnlocked, isEncryptionSetup, isLoading: encryptionLoading } = useEncryption();
  const { profile, loading: profileLoading, needsOnboarding } = useProfile();

  // CRITICAL: Redirect to onboarding if user hasn't completed it
  // This ensures new users AND old users without completed onboarding
  // go through the setup process (including PIN creation)
  useEffect(() => {
    if (!authLoading && !profileLoading && user && needsOnboarding) {
      navigate('/onboarding', { replace: true });
    }
  }, [authLoading, profileLoading, user, needsOnboarding, navigate]);

  // Also redirect if encryption not set up but onboarding supposedly completed
  // (handles legacy users who completed old onboarding without E2EE)
  useEffect(() => {
    if (!authLoading && !profileLoading && !encryptionLoading && 
        user && profile?.onboarding_completed && !isEncryptionSetup) {
      navigate('/onboarding', { replace: true });
    }
  }, [authLoading, profileLoading, encryptionLoading, user, profile, isEncryptionSetup, navigate]);

  // Show loader while checking auth, profile, and encryption status
  if (authLoading || profileLoading || encryptionLoading) {
    return <FullPageLoader />;
  }

  // If not logged in, don't render (parent should handle redirect)
  if (!user) {
    return <FullPageLoader />;
  }

  // If needs onboarding, show loader (redirect will happen via useEffect)
  if (needsOnboarding) {
    return <FullPageLoader />;
  }

  // If encryption not set up but should be, show loader (redirect will happen)
  if (!isEncryptionSetup && profile?.onboarding_completed) {
    return <FullPageLoader />;
  }

  // If encryption is set up but vault is locked, show unlock modal
  // with the content blurred in the background
  if (isEncryptionSetup && !isUnlocked) {
    return (
      <>
        {/* Show the actual content blurred in background */}
        <div className="blur-lg pointer-events-none opacity-60" aria-hidden="true">
          {children}
        </div>
        {/* Unlock modal overlay */}
        <UnlockVaultModal open={true} />
      </>
    );
  }

  // All checks passed - render the protected content
  return <>{children}</>;
}
