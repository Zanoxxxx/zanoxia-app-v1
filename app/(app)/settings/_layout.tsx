import { Stack } from 'expo-router'

export default function SettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="subscription" />
      <Stack.Screen name="voice-agent" />
      <Stack.Screen name="google-calendar" />
      <Stack.Screen name="notifications" />
    </Stack>
  )
}
