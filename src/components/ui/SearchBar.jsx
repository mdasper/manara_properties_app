import React from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Search, X } from 'lucide-react-native';
import { colors, getFontFamily, radius, spacing } from '../../theme';
import { springs } from '../../theme/motion';
import { useAppStore } from '../../store/useAppStore';

export function SearchBar({ value, onChangeText, placeholder = 'Search...', }) {
    const language = useAppStore((s) => s.language);
    const focused = useSharedValue(0);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: 1 + focused.value * 0.015 }],
        borderColor: focused.value > 0.5 ? colors.primary : colors.border,
    }));

    return (
        <Animated.View style={[styles.box, animStyle]}>
            <Search size={18} color={colors.textMuted} />
            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                onFocus={() => { focused.value = withSpring(1, springs.gentle); }}
                onBlur={() => { focused.value = withSpring(0, springs.gentle); }}
                accessibilityLabel={placeholder}
                style={[styles.input, { fontFamily: getFontFamily(language, 'regular') }]}
            />
            {value.length > 0 ? (
                <Pressable onPress={() => onChangeText('')} hitSlop={8} accessibilityLabel="Clear search" accessibilityRole="button">
                    <X size={16} color={colors.textSecondary} />
                </Pressable>
            ) : null}
        </Animated.View>
    );
}
const styles = StyleSheet.create({
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: spacing.sm,
        minHeight: 44,
        gap: spacing.xs,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: colors.textPrimary,
        paddingVertical: 8,
    },
});
