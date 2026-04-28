 import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="feed" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="rate" />
        <Stack.Screen name="edit" />
    </Stack>
  );
}