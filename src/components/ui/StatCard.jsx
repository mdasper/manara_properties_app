import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing, typography, useTheme } from '../../theme';
import { CountUp } from '../motion/CountUp';
import { AppText } from './AppText';
import { Card } from './Card';
export function StatCard({ label, value, prefix = '', suffix = '', subtitle, accentColor, icon, style, }) {
    const { colors } = useTheme();
    const resolvedAccent = accentColor ?? colors.primary;
    return (<Card style={style}>
      <View style={styles.top}>
        <AppText variant="caption" color={colors.textSecondary} style={{ flex: 1 }}>
          {label}
        </AppText>
        {icon}
      </View>
      <CountUp value={value} prefix={prefix} suffix={suffix} style={{
            ...typography.title,
            color: resolvedAccent,
            marginTop: spacing.xs,
        }}/>
      {subtitle ? (<AppText variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
          {subtitle}
        </AppText>) : null}
    </Card>);
}
const styles = StyleSheet.create({
    top: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.xs,
    },
});
