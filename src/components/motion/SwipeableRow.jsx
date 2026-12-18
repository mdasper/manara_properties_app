import React from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, } from 'react-native-reanimated';
import { springs } from '../../theme';
import { haptics } from '../../utils/haptics';
export function SwipeableRow({ children, onSwipeLeft, onSwipeRight }) {
    const translateX = useSharedValue(0);
    const pan = Gesture.Pan()
        .activeOffsetX([-16, 16])
        .onUpdate((e) => {
        translateX.value = Math.max(-96, Math.min(96, e.translationX));
    })
        .onEnd((e) => {
        if (e.translationX < -64 && onSwipeLeft) {
            runOnJS(haptics.warning)();
            runOnJS(onSwipeLeft)();
        }
        else if (e.translationX > 64 && onSwipeRight) {
            runOnJS(haptics.success)();
            runOnJS(onSwipeRight)();
        }
        translateX.value = withSpring(0, springs.snappy);
    });
    const rowStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));
    return (<GestureDetector gesture={pan}>
      <Animated.View style={[styles.row, rowStyle]}>{children}</Animated.View>
    </GestureDetector>);
}
const styles = StyleSheet.create({
    row: { width: '100%' },
});
