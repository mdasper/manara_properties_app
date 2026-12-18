import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors, getFontFamily, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
export function SearchBar({ value, onChangeText, placeholder = 'Search...', }) {
    const language = useAppStore((s) => s.language);
    return (<View style={styles.box}>
      <Search size={18} color={colors.textMuted}/>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} style={[styles.input, { fontFamily: getFontFamily(language, 'regular') }]}/>
      {value.length > 0 ? (<Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <X size={16} color={colors.textSecondary}/>
        </Pressable>) : null}
    </View>);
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
