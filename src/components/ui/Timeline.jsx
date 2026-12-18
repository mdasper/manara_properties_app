import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { FadeInStagger } from '../motion/FadeInStagger';
import { AppText } from './AppText';
export function Timeline({ items }) {
    return (<View>
      {items.map((item, idx) => {
            const dotColor = item.color ?? colors.primary;
            const isLast = idx === items.length - 1;
            return (<FadeInStagger key={item.id} index={idx}>
            <View style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.dot, { backgroundColor: dotColor }]}/>
                {!isLast ? <View style={styles.line}/> : null}
              </View>
              <View style={styles.content}>
                <AppText variant="small" weight="semibold">
                  {item.title}
                </AppText>
                {item.subtitle ? (<AppText variant="caption" color={colors.textSecondary}>
                    {item.subtitle}
                  </AppText>) : null}
                <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
                  {item.time}
                </AppText>
              </View>
            </View>
          </FadeInStagger>);
        })}
    </View>);
}
const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    rail: {
        alignItems: 'center',
        width: 16,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginTop: 5,
    },
    line: {
        width: 2,
        flex: 1,
        backgroundColor: colors.border,
        marginVertical: 4,
    },
    content: {
        flex: 1,
        paddingBottom: spacing.md,
    },
});
