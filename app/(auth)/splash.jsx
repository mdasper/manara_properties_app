import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn, FadeInUp, useAnimatedProps, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming, } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { colors, durations, radius, springs } from '../../src/theme';
import { useBootstrap } from '../../src/hooks/useBootstrap';
import { useReducedMotion } from '../../src/components/motion';
import { AppText } from '../../src/components/ui';
import { haptics } from '../../src/utils/haptics';
const AnimatedPath = Animated.createAnimatedComponent(Path);
const LETTER_GROUPS = ['MANARA ', 'PROPERTIES'];
export default function SplashScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { isReady, targetRoute } = useBootstrap();
    const reduced = useReducedMotion();
    const strokeOffset = useSharedValue(reduced ? 0 : 120);
    const logoScale = useSharedValue(reduced ? 1 : 0.7);
    const glowScale = useSharedValue(1);
    const screenOpacity = useSharedValue(1);
    const navigateNext = () => {
        router.replace(targetRoute);
    };
    useEffect(() => {
        if (!reduced) {
            strokeOffset.value = withTiming(0, { duration: 900 });
            logoScale.value = withSpring(1, springs.bouncy);
            glowScale.value = withRepeat(withSequence(withTiming(1.22, { duration: 1000 }), withTiming(1, { duration: 1000 })), -1, false);
            setTimeout(() => haptics.tap(), 850);
        }
    }, [glowScale, logoScale, reduced, strokeOffset]);
    useEffect(() => {
        if (!isReady)
            return;
        const timer = setTimeout(() => {
            screenOpacity.value = withTiming(0, { duration: durations.standard });
            setTimeout(navigateNext, 220);
        }, 2500);
        return () => clearTimeout(timer);
    }, [isReady]);
    const pathProps = useAnimatedProps(() => ({
        strokeDashoffset: strokeOffset.value,
    }));
    const logoStyle = useAnimatedStyle(() => ({
        transform: [{ scale: logoScale.value }],
    }));
    const glowStyle = useAnimatedStyle(() => ({
        transform: [{ scale: glowScale.value }],
    }));
    const containerFade = useAnimatedStyle(() => ({
        opacity: screenOpacity.value,
    }));
    return (<Pressable style={{ flex: 1 }} onPress={navigateNext}>
      <Animated.View style={[styles.root, containerFade]}>
        <LinearGradient colors={['#070B16', '#1E3A8A', '#2B4FC4']} style={StyleSheet.absoluteFill}/>

        <View style={styles.center}>
          <View style={styles.logoWrap}>
            <Animated.View style={[styles.glowRing, glowStyle]}/>
            <Animated.View style={[styles.logoBox, logoStyle]}>
              <Svg width={48} height={48} viewBox="0 0 48 48">
                <AnimatedPath d="M8 24L24 10l16 14v16H8V24z" fill="none" stroke={colors.primary} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} animatedProps={pathProps}/>
              </Svg>
            </Animated.View>
          </View>

          <View style={styles.wordmark}>
            {LETTER_GROUPS.map((group, idx) => (<Animated.View key={group} entering={reduced
                ? FadeIn.duration(durations.micro)
                : FadeInUp.duration(durations.standard).delay(450 + idx * 90)}>
                <AppText variant="display" color="#FFFFFF" style={styles.brandText}>
                  {group}
                </AppText>
              </Animated.View>))}
          </View>

          <Animated.View entering={FadeIn.duration(durations.large).delay(reduced ? 0 : 900)}>
            <AppText variant="body" color="rgba(255,255,255,0.82)" style={styles.tagline}>
              {t('common.tagline')}
            </AppText>
          </Animated.View>
        </View>
      </Animated.View>
    </Pressable>);
}
const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    center: { alignItems: 'center' },
    logoWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    glowRing: { position: 'absolute', width: 118, height: 118, borderRadius: 59, backgroundColor: 'rgba(255, 255, 255, 0.14)' },
    logoBox: { width: 86, height: 86, borderRadius: radius.xl, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
    wordmark: { flexDirection: 'row', alignItems: 'center' },
    brandText: { fontSize: 34, lineHeight: 40, letterSpacing: 0.5 },
    tagline: { marginTop: 8, textAlign: 'center' },
});
