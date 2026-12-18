import React from 'react';
import { Text } from 'react-native';
import { getFontFamily, typography, useTheme } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
export function AppText({ variant = 'body', weight, color, style, children, ...rest }) {
    const { colors } = useTheme();
    const language = useAppStore((s) => s.language);
    const baseStyle = typography[variant];
    const resolvedWeight = weight ??
        (variant === 'display' || variant === 'title'
            ? 'bold'
            : variant === 'heading'
                ? 'semibold'
                : variant === 'caption'
                    ? 'medium'
                    : 'regular');
    const computed = {
        ...baseStyle,
        fontFamily: getFontFamily(language, resolvedWeight),
        color: color ?? colors.textPrimary,
    };
    return (<Text style={[computed, style]} {...rest}>
      {children}
    </Text>);
}
