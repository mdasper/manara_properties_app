import React from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, } from 'react-native-reanimated';
import { springs } from '../../theme/motion';
import { usePressHaptics } from './usePressHaptics';
import { useReducedMotion } from './useReducedMotion';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export function PressableScale({ children, style, haptic = true, scaleTo = 0.97, onPressIn, onPressOut, disabled, ...rest }) {
    const scale = useSharedValue(1);
    const { triggerLight } = usePressHaptics();
    const reduced = useReducedMotion();
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));
    return (<AnimatedPressable disabled={disabled} onPressIn={(e) => {
            if (!disabled) {
                if (!reduced) {
                    scale.value = withSpring(scaleTo, springs.snappy);
                }
                if (haptic)
                    triggerLight();
            }
            onPressIn?.(e);
        }} onPressOut={(e) => {
            if (!reduced) {
                scale.value = withSpring(1, springs.snappy);
            }
            onPressOut?.(e);
        }} style={[animatedStyle, style]} {...rest}>
      {children}
    </AnimatedPressable>);
}
