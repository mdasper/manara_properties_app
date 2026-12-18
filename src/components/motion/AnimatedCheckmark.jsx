import React, { useEffect } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withTiming, } from 'react-native-reanimated';
import { colors } from '../../theme/colors';
import { durations } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';
const AnimatedPath = Animated.createAnimatedComponent(Path);
export function AnimatedCheckmark({ size = 48, color = colors.success, }) {
    const reduced = useReducedMotion();
    const progress = useSharedValue(reduced ? 0 : 36);
    useEffect(() => {
        if (!reduced) {
            progress.value = withTiming(0, { duration: durations.large });
        }
    }, [progress, reduced]);
    const animatedProps = useAnimatedProps(() => ({
        strokeDashoffset: progress.value,
    }));
    return (<Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={22} fill={colors.successTint}/>
      <AnimatedPath d="M14 25l7 7 13-14" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={36} animatedProps={animatedProps}/>
    </Svg>);
}
