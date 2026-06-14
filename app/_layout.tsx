import {
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from '@expo-google-fonts/instrument-serif';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import 'react-native-reanimated';
import { ToastProvider } from '../components/Toast';
import { AuthProvider, useAuth } from '../hooks/useAuth';

export {
  ErrorBoundary
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'splash',
};

SplashScreen.preventAutoHideAsync();

/**
 * NavigationGuard — Reactively routes based on auth state.
 * 
 * Once the auth context finishes loading:
 * - No session → /sign-in
 * - Session + not onboarded → /onboarding
 * - Session + onboarded → /(tabs)
 * 
 * Also handles sign-out: when session becomes null,
 * automatically navigates to /sign-in.
 */
function NavigationGuard({ children }: { children: React.ReactNode }) {
  const { session, loading, profile } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Don't navigate until auth state is resolved
    if (loading) return;

    // Don't navigate while on splash (let the splash animation finish first)
    const currentSegment = segments[0];
    if (currentSegment === 'splash') return;

    const inAuthGroup = currentSegment === 'sign-in' || currentSegment === 'otp-verify';

    if (!session) {
      // Not authenticated — redirect to sign-in if not already there
      if (!inAuthGroup) {
        router.replace('/sign-in');
      }
    } else {
      // Authenticated — check onboarding status
      if (inAuthGroup) {
        // User just signed in — route to the right place
        if (profile?.onboarding_completed) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding');
        }
      }
    }

    hasNavigated.current = true;
  }, [loading, session, profile, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <ToastProvider>
        <RootLayoutNav />
      </ToastProvider>
    </AuthProvider>
  );
}

function RootLayoutNav() {
  return (
    <NavigationGuard>
      <StatusBar style="dark" backgroundColor="#F2F0E9" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F2F0E9' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="splash" options={{ animation: 'none' }} />
        <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
        <Stack.Screen name="otp-verify" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="capture"
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        <Stack.Screen
          name="legacy-book"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="entry-reader"
          options={{
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="upgrade"
          options={{
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </NavigationGuard>
  );
}

