import React, { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, } from 'react-native-reanimated';
import { colors, radius } from '../../theme';
import { useReducedMotion } from './useReducedMotion';
export function Shimmer({ width = '100%', height = 16, borderRadius = radius.sm, style, }) {
    const opacity = useSharedValue(0.45);
    const reduced = useReducedMotion();
    useEffect(() => {
        if (reduced)
            return;
        opacity.value = withRepeat(withTiming(0.95, { duration: 850 }), -1, true);
    }, [opacity, reduced]);
    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));
    return (<Animated.View style={[
            {
                width,
                height,
                borderRadius,
                backgroundColor: colors.surfaceMuted,
            },
            animatedStyle,
            style,
        ]}/>);
}
