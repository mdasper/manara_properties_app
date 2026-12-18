import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withTiming, } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { durations } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
export function ProgressRing({ progress, size = 56, strokeWidth = 6, color = colors.primary, }) {
    const reduced = useReducedMotion();
    const r = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(1, progress));
    const animatedProgress = useSharedValue(reduced ? clamped : 0);
    useEffect(() => {
        if (reduced) {
            animatedProgress.value = clamped;
        }
        else {
            animatedProgress.value = withTiming(clamped, { duration: durations.large });
        }
    }, [clamped, animatedProgress, reduced]);
    const animatedProps = useAnimatedProps(() => ({
        strokeDashoffset: circumference * (1 - animatedProgress.value),
    }));
    return (<Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceMuted} strokeWidth={strokeWidth} fill="none"/>
      {Platform.OS === 'web' ? (<Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped)} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}/>) : (<AnimatedCircle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circumference} strokeLinecap="round" rotation="-90" origin={`${size / 2}, ${size / 2}`} animatedProps={animatedProps}/>)}
    </Svg>);
}
