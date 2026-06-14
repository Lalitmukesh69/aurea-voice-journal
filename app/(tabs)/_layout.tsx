// Tabs Layout — Custom Floating Island Navigation
// PRD Section 3: Replaces standard BottomNavigationView

import { FloatingDock } from '@/components/ui/FloatingDock';
import { COLORS } from '@/constants/AureaTheme';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' }, // Hide default tab bar
        sceneStyle: { backgroundColor: COLORS.Bone },
      }}
      tabBar={(props) => <FloatingDock {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="capture" options={{ title: 'Capture' }} />
      <Tabs.Screen name="timeline" options={{ title: 'Timeline' }} />
      <Tabs.Screen name="menu" options={{ title: 'Menu' }} />
    </Tabs>
  );
}
