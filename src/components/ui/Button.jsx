import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
const variantStyles = {
    primary: { bg: colors.primary, text: colors.textInverse },
    secondary: { bg: colors.surfaceMuted, text: colors.textPrimary },
    outline: { bg: 'transparent', border: colors.border, text: colors.textPrimary },
    ghost: { bg: 'transparent', text: colors.primary },
    danger: { bg: colors.danger, text: colors.textInverse },
    success: { bg: colors.success, text: colors.textInverse },
};
export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, locked = false, leftIcon, style, }) {
    const palette = variantStyles[variant];
    const isDisabled = disabled || loading;
    return (<PressableScale onPress={onPress} disabled={isDisabled} style={[
            styles.base,
            {
                backgroundColor: palette.bg,
                borderColor: palette.border ?? 'transparent',
                borderWidth: palette.border ? 1 : 0,
                opacity: isDisabled ? 0.55 : 1,
            },
            style ?? {},
        ]}>
      {loading ? (<ActivityIndicator size="small" color={palette.text}/>) : (<View style={styles.row}>
          {locked ? <Lock size={16} color={palette.text}/> : leftIcon}
          <AppText variant="body" weight="semibold" color={palette.text}>
            {title}
          </AppText>
        </View>)}
    </PressableScale>);
}
const styles = StyleSheet.create({
    base: {
        minHeight: 48,
        borderRadius: radius.md,
        paddingHorizontal: spacing.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
});
