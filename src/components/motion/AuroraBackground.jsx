import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, } from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { useDeviceTier } from '../../hooks/useDeviceTier';
import { useReducedMotion } from './useReducedMotion';
export function AuroraBackground({ children }) {
    const { isDark } = useTheme();
    const tier = useDeviceTier();
    const reduced = useReducedMotion();
    const drift = useSharedValue(0);
    useEffect(() => {
        if (tier === 'low' || reduced)
            return;
        drift.value = withRepeat(withSequence(withTiming(12, { duration: 4000 }), withTiming(-12, { duration: 4000 })), -1, true);
    }, [drift, reduced, tier]);
    const blobStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: drift.value }, { translateY: drift.value * 0.5 }],
    }));
    return (<View style={styles.root}>
      <LinearGradient colors={isDark ? ['#070B16', '#0B1222'] : ['#F6F8FC', '#EEF2F9']} style={StyleSheet.absoluteFill}/>
      {tier === 'high' ? (<>
          <Animated.View style={[
                styles.blobTop,
                { backgroundColor: isDark ? 'rgba(91,124,250,0.08)' : 'rgba(30,58,138,0.07)' },
                blobStyle,
            ]}/>
          <Animated.View style={[
                styles.blobBottom,
                { backgroundColor: isDark ? 'rgba(230,192,104,0.06)' : 'rgba(200,162,74,0.07)' },
                blobStyle,
            ]}/>
        </>) : null}
      {children}
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1, position: 'relative', overflow: 'hidden' },
    blobTop: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120 },
    blobBottom: { position: 'absolute', bottom: -90, left: -70, width: 260, height: 260, borderRadius: 130 },
});
