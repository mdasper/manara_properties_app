import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { AppText } from './AppText';
import { PressableScale } from '../motion/PressableScale';
export function Divider({ style }) {
    return <View style={[styles.divider, style]}/>;
}
export function SectionHeader({ title, actionLabel, onActionPress }) {
    return (<View style={styles.section}>
      <AppText variant="heading">{title}</AppText>
      {actionLabel && onActionPress ? (<PressableScale onPress={onActionPress}>
          <AppText variant="small" weight="semibold" color={colors.primary}>
            {actionLabel}
          </AppText>
        </PressableScale>) : null}
    </View>);
}
const styles = StyleSheet.create({
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.sm,
    },
    section: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
    },
});
