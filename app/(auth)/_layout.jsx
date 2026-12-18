import { Stack } from 'expo-router';
export default function AuthLayout() {
    return (<Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="splash"/>
      <Stack.Screen name="welcome"/>
      <Stack.Screen name="login" options={{ animation: 'fade', animationDuration: 320 }}/>
    </Stack>);
}
