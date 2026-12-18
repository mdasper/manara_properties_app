import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, getFontFamily, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { AppText } from './AppText';
export function Input({ label, error, leftIcon, rightIcon, containerStyle, style, ...rest }) {
    const [focused, setFocused] = useState(false);
    const language = useAppStore((s) => s.language);
    const borderColor = error
        ? colors.danger
        : focused
            ? colors.primary
            : colors.border;
    return (<View style={[styles.wrapper, containerStyle]}>
      <AppText variant="caption" weight="semibold" color={error ? colors.danger : focused ? colors.primary : colors.textSecondary} style={styles.label}>
        {label}
      </AppText>
      <View style={[styles.box, { borderColor }]}>
        {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
        <TextInput placeholderTextColor={colors.textMuted} onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
        }} onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
        }} style={[
            styles.input,
            { fontFamily: getFontFamily(language, 'regular') },
            style,
        ]} {...rest}/>
        {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
      </View>
      {error ? (<AppText variant="caption" color={colors.danger} style={styles.error}>
          {error}
        </AppText>) : null}
    </View>);
}
const styles = StyleSheet.create({
    wrapper: { marginBottom: spacing.md },
    label: { marginBottom: 6 },
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderRadius: radius.md,
        minHeight: 48,
        paddingHorizontal: spacing.sm,
    },
    iconLeft: { marginRight: spacing.xs },
    iconRight: { marginLeft: spacing.xs },
    input: {
        flex: 1,
        fontSize: 16,
        color: colors.textPrimary,
        paddingVertical: 10,
    },
    error: { marginTop: 4 },
});
