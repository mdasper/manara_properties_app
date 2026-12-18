import React from 'react';
import { StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function Chip({ label, selected = false, onPress, style }) {
    return (<PressableScale onPress={onPress} style={[
            styles.chip,
            {
                backgroundColor: selected ? colors.primary : colors.surface,
                borderColor: selected ? colors.primary : colors.border,
            },
            style ?? {},
        ]}>
      <AppText variant="small" weight="medium" color={selected ? colors.textInverse : colors.textSecondary}>
        {label}
      </AppText>
    </PressableScale>);
}
const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        borderWidth: 1,
    },
});
