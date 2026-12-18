import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../../theme';
import { durations } from '../../theme/motion';
import { AppText } from './AppText';
export function Toast({ visible, message, type = 'success', onHide, durationMs = 2600, }) {
    useEffect(() => {
        if (!visible || !onHide)
            return;
        const timer = setTimeout(onHide, durationMs);
        return () => clearTimeout(timer);
    }, [visible, onHide, durationMs]);
    if (!visible)
        return null;
    const palette = type === 'success'
        ? { bg: colors.success, icon: <CheckCircle2 size={18} color="#fff"/> }
        : type === 'error'
            ? { bg: colors.danger, icon: <AlertCircle size={18} color="#fff"/> }
            : { bg: colors.primary, icon: <Info size={18} color="#fff"/> };
    return (<Animated.View entering={SlideInUp.duration(durations.standard)} exiting={SlideOutUp.duration(durations.micro)} style={[styles.toast, { backgroundColor: palette.bg }]}>
      <View style={styles.row}>
        {palette.icon}
        <AppText variant="small" weight="semibold" color="#fff" style={{ flex: 1 }}>
          {message}
        </AppText>
      </View>
    </Animated.View>);
}
const styles = StyleSheet.create({
    toast: {
        position: 'absolute',
        top: 52,
        left: spacing.md,
        right: spacing.md,
        borderRadius: radius.md,
        padding: spacing.sm,
        zIndex: 999,
        ...shadows.lg,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
});
