import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { ArrowRight, Building2, Home, Languages, Shield } from 'lucide-react-native';
import { brand } from '../../src/config/brand';
import { useAppStore } from '../../src/store/useAppStore';
import { getGreeting } from '../../src/features/greetings/getGreeting';
import { durations, radius, spacing } from '../../src/theme';
import { PressableScale } from '../../src/components/motion';
import { AppText, IconButton } from '../../src/components/ui';
import { BlurView } from 'expo-blur';
import { haptics } from '../../src/utils/haptics';
export default function WelcomeScreen() {
    const router = useRouter();
    const language = useAppStore((s) => s.language);
    const toggleLanguage = useAppStore((s) => s.toggleLanguage);
    const setHasSeenWelcome = useAppStore((s) => s.setHasSeenWelcome);
    const greeting = getGreeting({ role: 'tenant', name: '', language });
    const floatY = useSharedValue(0);
    const keyScale = useSharedValue(0.8);
    const arrowX = useSharedValue(0);
    const exitRotateX = useSharedValue(0);
    const exitScale = useSharedValue(1);
    const exitOpacity = useSharedValue(1);

    useEffect(() => {
        floatY.value = withRepeat(withSequence(withTiming(-8, { duration: 1800 }), withTiming(0, { duration: 1800 })), -1, true);
        keyScale.value = withRepeat(withSequence(withSpring(1.08, { damping: 10 }), withSpring(1, { damping: 10 })), -1, true);
        arrowX.value = withRepeat(withSequence(withTiming(5, { duration: 700 }), withTiming(0, { duration: 700 })), -1, true);
    }, [arrowX, floatY, keyScale]);

    const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: floatY.value }] }));
    const keyStyle = useAnimatedStyle(() => ({ transform: [{ scale: keyScale.value }] }));
    const arrowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: arrowX.value }] }));
    const exitStyle = useAnimatedStyle(() => ({
        transform: [
            { perspective: 900 },
            { rotateX: `${exitRotateX.value}deg` },
            { skewX: `${exitRotateX.value * -0.25}deg` },
            { scale: exitScale.value },
        ],
        opacity: exitOpacity.value,
    }));

    const handleGetStarted = () => {
        haptics.success();
        setHasSeenWelcome(true);
        const ease = Easing.bezier(0.22, 1, 0.36, 1);
        exitRotateX.value = withTiming(18, { duration: 680, easing: ease });
        exitScale.value = withTiming(1.45, { duration: 680, easing: ease });
        exitOpacity.value = withTiming(0, { duration: 650, easing: ease });
        setTimeout(() => {
            router.replace('/(auth)/login');
        }, 650);
    };
    return (<Animated.View style={[styles.root, exitStyle]}>
      <Image source={{ uri: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=95' }} style={{ position: 'absolute', top: '20%', left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={300}/>
      <LinearGradient colors={['#070F26', 'rgba(7,15,38,0.10)', 'rgba(7,15,38,0.88)', '#070F26']} locations={[0.16, 0.45, 0.78, 1]} style={StyleSheet.absoluteFill}/>

      <SafeAreaView style={styles.safe}>
        {/* Top-right EN/TA toggle */}
        <View style={styles.topRow}>
          <View style={{ width: 56 }}/>
          <View style={{ alignItems: 'center' }}>
            <Building2 size={32} color="#E6BA5E"/>
            <AppText variant="title" weight="bold" color="#FFFFFF" style={styles.orgName}>
              {'MANARA\nPROPERTIES'}
            </AppText>
            <AppText variant="small" color="rgba(255,255,255,0.88)" style={{ textAlign: 'center', marginTop: 8 }}>
              {'Your Dream Property,\nOur Priority'}
            </AppText>
            <View style={styles.goldLine}/>
          </View>
          <PressableScale onPress={toggleLanguage} style={{ width: 56, alignItems: 'flex-end' }}>
            <View style={styles.langBtn}>
              <Languages size={13} color="#E6BA5E"/>
              <AppText variant="caption" weight="bold" color="#FFFFFF">
                {language.toUpperCase()}
              </AppText>
            </View>
          </PressableScale>
        </View>

        {/* Bottom Seamless Greeting + Gold CTA (No Box) */}
        <Animated.View entering={FadeInUp.duration(durations.standard).delay(250)} style={styles.bottomWrap}>
          <AppText variant="title" color="#FFFFFF" style={{ fontSize: 30, fontWeight: '700', textAlign: 'center' }}>
            {greeting.title.replace(/,\s*User$/, '')}
          </AppText>
          <AppText variant="body" color="rgba(255,255,255,0.84)" style={{ textAlign: 'center', marginTop: 6, marginBottom: 22 }}>
            {brand.tagline[language]}
          </AppText>

          <PressableScale onPress={handleGetStarted} style={{ width: '100%' }}>
            <LinearGradient colors={['#F7D98C', '#E6BA5E', '#D19A36']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.goldCta}>
              <AppText variant="body" weight="bold" color="#0B1330">
                Get Started
              </AppText>
              <Animated.View style={arrowStyle}>
                <ArrowRight size={20} color="#0B1330"/>
              </Animated.View>
            </LinearGradient>
          </PressableScale>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#070F26' },
    safe: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 16 },
    topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 8 },
    orgName: { letterSpacing: 3, textAlign: 'center', lineHeight: 28, marginTop: 10 },
    goldLine: { width: 44, height: 2, backgroundColor: '#E6BA5E', marginTop: 12 },
    langBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.12)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 14,
    },
    bottomWrap: { marginBottom: 12 },
    glassCard: {
        borderRadius: 28,
        padding: 24,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.14)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.30)',
        alignItems: 'center',
    },
    goldCta: {
        height: 56,
        borderRadius: 28,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
});
