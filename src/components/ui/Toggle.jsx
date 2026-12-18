import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, } from 'react-native-reanimated';
import { colors, radius, springs } from '../../theme';
import { usePressHaptics } from '../motion/usePressHaptics';
export function Toggle({ value, onValueChange, disabled = false }) {
    const translateX = useSharedValue(value ? 20 : 0);
    const { triggerLight } = usePressHaptics();
    useEffect(() => {
        translateX.value = withSpring(value ? 20 : 0, springs.snappy);
    }, [value, translateX]);
    const thumbStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));
    return (<Pressable disabled={disabled} onPress={() => {
            triggerLight();
            onValueChange(!value);
        }} style={[
            styles.track,
            {
                backgroundColor: value ? colors.primary : colors.border,
                opacity: disabled ? 0.5 : 1,
            },
        ]}>
      <Animated.View style={[styles.thumb, thumbStyle]}/>
    </Pressable>);
}
const styles = StyleSheet.create({
    track: {
        width: 48,
        height: 28,
        borderRadius: radius.full,
        padding: 2,
        justifyContent: 'center',
    },
    thumb: {
        width: 24,
        height: 24,
        borderRadius: radius.full,
        backgroundColor: colors.surface,
    },
});
