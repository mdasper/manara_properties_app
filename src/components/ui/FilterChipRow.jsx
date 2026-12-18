import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../theme';
import { Chip } from './Chip';
export function FilterChipRow({ options, selectedKey, onSelect }) {
    return (<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {options.map((opt) => (<Chip key={opt.key} label={opt.label} selected={opt.key === selectedKey} onPress={() => onSelect(opt.key)}/>))}
    </ScrollView>);
}
const styles = StyleSheet.create({
    row: {
        gap: spacing.xs,
        paddingVertical: 4,
    },
});
