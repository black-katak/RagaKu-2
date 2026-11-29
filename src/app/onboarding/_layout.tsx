import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: Platform.OS === 'web' ? 'none' : 'default' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="biometric" />
      <Stack.Screen name="health" />
      <Stack.Screen name="equipment" />
      <Stack.Screen name="activities" />
    </Stack>
  );
}
