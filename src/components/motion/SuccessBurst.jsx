import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, } from 'react-native-reanimated';
import { colors, springs } from '../../theme';
import { useDeviceTier } from '../../hooks/useDeviceTier';
import { AnimatedCheckmark } from './AnimatedCheckmark';
import { useReducedMotion } from './useReducedMotion';
export function SuccessBurst({ size = 72, celebrate = true }) {
    const reduced = useReducedMotion();
    const tier = useDeviceTier();
    const ripple = useSharedValue(0.6);
    const rippleOpacity = useSharedValue(0.5);
    useEffect(() => {
        if (reduced || tier === 'low' || !celebrate)
            return;
        ripple.value = withSpring(1.5, springs.gentle);
        rippleOpacity.value = withDelay(150, withTiming(0, { duration: 450 }));
    }, [celebrate, reduced, ripple, rippleOpacity, tier]);
    const rippleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: ripple.value }],
        opacity: rippleOpacity.value,
    }));
    return (<View style={[styles.wrap, { width: size * 1.6, height: size * 1.6 }]}>
      {celebrate && !reduced && tier === 'high' ? (<Animated.View style={[
                styles.ring,
                { width: size, height: size, borderRadius: size / 2, borderColor: colors.accent },
                rippleStyle,
            ]}/>) : null}
      <AnimatedCheckmark size={size}/>
    </View>);
}
const styles = StyleSheet.create({
    wrap: { alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute', borderWidth: 3 },
});
