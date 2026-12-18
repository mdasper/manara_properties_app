import { Easing } from 'react-native-reanimated';
export const springs = {
    gentle: { damping: 20, stiffness: 180 },
    snappy: { damping: 18, stiffness: 300 },
    bouncy: { damping: 12, stiffness: 220 },
};
export const durations = {
    micro: 150,
    standard: 280,
    large: 450,
};
export const easing = {
    standard: Easing.bezier(0.22, 1, 0.36, 1),
};
export const stagger = {
    delayMs: 60,
    maxItems: 8,
};
