import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { PremiumTabBar } from '@/components/navigation/PremiumTabBar';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { WorkoutsScreen } from '@/screens/workouts/WorkoutsScreen';
import { AIChatScreen } from '@/screens/chat/AIChatScreen';
import { ProgressScreen } from '@/screens/progress/ProgressScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';

export type MainTabParamList = {
  Home: undefined;
  Workouts: undefined;
  AI: undefined;
  Progress: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <PremiumTabBar {...props} />}
      screenOptions={{ headerShown: false, lazy: true }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Workouts" component={WorkoutsScreen} />
      <Tab.Screen name="AI" component={AIChatScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
