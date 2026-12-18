import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, useTheme } from '../../theme';

export function GlassCard({ variant = 'tile', children, style, padded = true }) {
    const { colors, gradients } = useTheme();
    const borderRadius = variant === 'hero' ? 28 : variant === 'pill' ? 14 : 24;

    if (variant === 'hero') {
        return (
            <LinearGradient
                colors={gradients.hero}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.hero, { borderRadius }, padded && styles.padded, style]}
            >
                {children}
            </LinearGradient>
        );
    }

    const bgColor = variant === 'alert' ? colors.amberTint : colors.glassFill;

    return (
        <View style={[styles.glassWrap, { borderRadius, borderColor: colors.glassBorder, backgroundColor: bgColor }, style]}>
            <BlurView intensity={24} tint="light" style={StyleSheet.absoluteFill} />
            <View style={padded ? styles.padded : undefined}>{children}</View>
        </View>
    );
}

const styles = StyleSheet.create({
    glassWrap: {
        overflow: 'hidden',
        borderWidth: 1,
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.13,
        shadowRadius: 32,
        elevation: 6,
    },
    hero: {
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.25)',
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 18 },
        shadowOpacity: 0.35,
        shadowRadius: 40,
        elevation: 10,
    },
    padded: {
        padding: spacing.md,
    },
});
