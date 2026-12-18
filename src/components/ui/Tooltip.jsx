import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';
export function Tooltip({ text, visible = true }) {
    if (!visible)
        return null;
    return (<View style={styles.tip}>
      <Lock size={12} color={colors.textInverse}/>
      <AppText variant="caption" color={colors.textInverse}>
        {text}
      </AppText>
    </View>);
}
const styles = StyleSheet.create({
    tip: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: colors.textPrimary,
        paddingHorizontal: spacing.xs + 2,
        paddingVertical: 4,
        borderRadius: radius.sm,
        gap: 5,
    },
});
