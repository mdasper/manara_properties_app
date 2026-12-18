import React from 'react';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { stagger, durations } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';
export function FadeInStagger({ index = 0, children, style }) {
    const reduced = useReducedMotion();
    const clampedIndex = Math.min(index, stagger.maxItems);
    const delay = clampedIndex * stagger.delayMs;
    if (reduced) {
        return (<Animated.View entering={FadeIn.duration(durations.micro).delay(delay)} style={style}>
        {children}
      </Animated.View>);
    }
    return (<Animated.View entering={FadeInDown.duration(durations.standard)
            .delay(delay)
            .withInitialValues({ transform: [{ translateY: 16 }], opacity: 0 })} style={style}>
      {children}
    </Animated.View>);
}
