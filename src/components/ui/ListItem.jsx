import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing, useTheme } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function ListItem({ title, subtitle, left, right, onPress, style }) {
    const { colors } = useTheme();
    const content = (<View style={[styles.row, { backgroundColor: colors.surface }, style]}>
      {left ? <View style={styles.left}>{left}</View> : null}
      <View style={styles.center}>
        <AppText variant="body" weight="semibold" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (<AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
            {subtitle}
          </AppText>) : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>);
    if (onPress) {
        return <PressableScale onPress={onPress}>{content}</PressableScale>;
    }
    return content;
}
const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
    },
    left: { justifyContent: 'center' },
    center: { flex: 1 },
    right: { justifyContent: 'center', alignItems: 'flex-end' },
});
