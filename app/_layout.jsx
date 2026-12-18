import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, } from '@expo-google-fonts/inter';
import { NotoSansTamil_400Regular, NotoSansTamil_500Medium, NotoSansTamil_600SemiBold, NotoSansTamil_700Bold, } from '@expo-google-fonts/noto-sans-tamil';
import { PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, } from '@expo-google-fonts/plus-jakarta-sans';
import '../src/i18n';
import { ThemeProvider, useTheme } from '../src/theme';
import { useAppStore } from '../src/store/useAppStore';
import { AppDrawer } from '../src/components/ui/AppDrawer';
import { OfflineBanner } from '../src/components/ui/OfflineBanner';

function RootNavigator() {
    const { colors, isDark } = useTheme();
    const drawerOpen = useAppStore((s) => s.drawerOpen);
    const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
    const slideX = useSharedValue(0);
    const radiusVal = useSharedValue(0);

    useEffect(() => {
        const ease = Easing.bezier(0.22, 1, 0.36, 1);
        slideX.value = withTiming(drawerOpen ? 290 : 0, { duration: 260, easing: ease });
        radiusVal.value = withTiming(drawerOpen ? 24 : 0, { duration: 260, easing: ease });
    }, [drawerOpen, radiusVal, slideX]);

    const mainStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: slideX.value }],
        borderRadius: radiusVal.value,
    }));

    return (<GestureHandlerRootView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'}/>
        {drawerOpen ? (<View style={StyleSheet.absoluteFill}>
            <AppDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} inline/>
          </View>) : null}
        <Animated.View style={[{ flex: 1, overflow: 'hidden', backgroundColor: colors.background, shadowColor: '#0B1330', shadowOpacity: drawerOpen ? 0.16 : 0, shadowRadius: 20, elevation: drawerOpen ? 12 : 0 }, mainStyle]}>
          <OfflineBanner offline={false}/>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index"/>
            <Stack.Screen name="(auth)"/>
            <Stack.Screen name="(admin)"/>
            <Stack.Screen name="(manager)"/>
            <Stack.Screen name="(tenant)"/>
            <Stack.Screen name="dev/gallery"/>
          </Stack>
          {drawerOpen ? (<Pressable style={StyleSheet.absoluteFill} onPress={() => setDrawerOpen(false)}/>) : null}
        </Animated.View>
      </SafeAreaProvider>
    </GestureHandlerRootView>);
}
export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
        NotoSansTamil_400Regular,
        NotoSansTamil_500Medium,
        NotoSansTamil_600SemiBold,
        NotoSansTamil_700Bold,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
    });
    if (!fontsLoaded) {
        return null;
    }
    return (<ThemeProvider>
      <RootNavigator />
    </ThemeProvider>);
}
