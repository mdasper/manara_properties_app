import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ChevronDown, Check } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { SlideUpSheet } from '../motion/SlideUpSheet';
import { AppText } from './AppText';
export function Select({ label, value, options, placeholder = 'Select an option', onChange, error, }) {
    const [open, setOpen] = useState(false);
    const selected = options.find((o) => o.value === value);
    return (<View style={styles.wrapper}>
      <AppText variant="caption" weight="semibold" color={error ? colors.danger : colors.textSecondary} style={styles.label}>
        {label}
      </AppText>
      <PressableScale onPress={() => setOpen(true)} style={[
            styles.trigger,
            { borderColor: error ? colors.danger : colors.border },
        ]}>
        <AppText variant="body" color={selected ? colors.textPrimary : colors.textMuted} numberOfLines={1} style={{ flex: 1 }}>
          {selected ? selected.label : placeholder}
        </AppText>
        <ChevronDown size={18} color={colors.textSecondary}/>
      </PressableScale>

      {error ? (<AppText variant="caption" color={colors.danger} style={{ marginTop: 4 }}>
          {error}
        </AppText>) : null}

      <SlideUpSheet visible={open} onClose={() => setOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.md }}>
          {label}
        </AppText>
        <FlatList data={options} keyExtractor={(item) => item.value} style={{ maxHeight: 320 }} renderItem={({ item }) => {
            const isSelected = item.value === value;
            return (<PressableScale onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                }} style={[
                    styles.option,
                    isSelected ? { backgroundColor: colors.primaryTint } : {},
                ]}>
                <View style={{ flex: 1 }}>
                  <AppText variant="body" weight={isSelected ? 'semibold' : 'regular'}>
                    {item.label}
                  </AppText>
                  {item.subtitle ? (<AppText variant="caption" color={colors.textSecondary}>
                      {item.subtitle}
                    </AppText>) : null}
                </View>
                {isSelected ? <Check size={18} color={colors.primary}/> : null}
              </PressableScale>);
        }}/>
      </SlideUpSheet>
    </View>);
}
const styles = StyleSheet.create({
    wrapper: { marginBottom: spacing.md },
    label: { marginBottom: 6 },
    trigger: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1.5,
        borderRadius: radius.md,
        minHeight: 48,
        paddingHorizontal: spacing.sm,
        gap: spacing.xs,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.sm,
        marginBottom: 4,
    },
});
