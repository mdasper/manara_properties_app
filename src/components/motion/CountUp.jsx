import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { durations } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';
export function CountUp({ value, prefix = '', suffix = '', formatIndian = true, duration = durations.large, style, }) {
    const reduced = useReducedMotion();
    const [display, setDisplay] = useState(reduced ? value : 0);
    useEffect(() => {
        if (reduced) {
            setDisplay(value);
            return;
        }
        let frameId = 0;
        const start = Date.now();
        const from = 0;
        const tick = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            // Cubic ease out
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(from + (value - from) * eased));
            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            }
        };
        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [value, duration, reduced]);
    const formatted = formatIndian ? display.toLocaleString('en-IN') : String(display);
    return (<Text style={style}>
      {prefix}
      {formatted}
      {suffix}
    </Text>);
}
