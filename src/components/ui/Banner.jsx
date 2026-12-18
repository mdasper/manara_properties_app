import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertTriangle, Info } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';
export function Banner({ message, variant = 'info' }) {
    const isWarning = variant === 'warning';
    const bg = isWarning ? colors.warningTint : colors.infoTint;
    const fg = isWarning ? '#B45309' : colors.info;
    return (<View style={[styles.banner, { backgroundColor: bg, borderColor: fg }]}>
      {isWarning ? (<AlertTriangle size={18} color={fg}/>) : (<Info size={18} color={fg}/>)}
      <AppText variant="small" weight="semibold" color={fg} style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>);
}
const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        borderRadius: radius.md,
        borderWidth: 1,
        gap: spacing.xs,
    },
});
