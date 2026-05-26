import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { OnboardingFlow } from '@/screens/onboarding/OnboardingFlow';

export type OnboardingStackParamList = {
  Flow: undefined;
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

/**
 * Onboarding is a single flow component that internally manages the
 * question sequence; we wrap it in a stack so future "edit answers"
 * routes can slot in without restructuring.
 */
export function OnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="Flow" component={OnboardingFlow} />
    </Stack.Navigator>
  );
}
