import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Illustration } from './Illustrations';
export function EmptyState({ title, subtitle, icon, illustration = 'empty-properties', ctaLabel, onCtaPress, }) {
    return (<View style={styles.container}>
      <View style={styles.iconBox}>
        {icon ?? <Illustration name={illustration} size={84}/>}
      </View>
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>
      {subtitle ? (<AppText variant="small" color={colors.textSecondary} style={styles.sub}>
          {subtitle}
        </AppText>) : null}
      {ctaLabel && onCtaPress ? (<Button title={ctaLabel} onPress={onCtaPress} style={{ marginTop: spacing.md }}/>) : null}
    </View>);
}
const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    iconBox: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    title: { textAlign: 'center' },
    sub: { textAlign: 'center', marginTop: spacing.xs },
});
