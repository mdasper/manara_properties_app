import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, shadows, spacing, useTheme } from '../../theme';
export function Card({ children, style, padded = true }) {
    const { colors, isDark } = useTheme();
    return (<View style={[
            styles.card,
            {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                ...(isDark ? { borderTopColor: colors.innerHighlight } : shadows.md),
            },
            padded && styles.padded,
            style,
        ]}>
      {children}
    </View>);
}
const styles = StyleSheet.create({
    card: {
        borderRadius: radius.lg,
        borderWidth: 1,
    },
    padded: {
        padding: spacing.md,
    },
});
