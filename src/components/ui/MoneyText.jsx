import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { getFontFamily } from '../../theme/typography';
import { useAppStore } from '../../store/useAppStore';
export function MoneyText({ amount, size = 24, color, style }) {
    const { colors } = useTheme();
    const language = useAppStore((s) => s.language);
    const resolvedColor = color ?? colors.text;
    const formatted = Math.round(amount).toLocaleString('en-IN');
    return (<View style={styles.row}>
      <Text style={{
            fontSize: Math.round(size * 0.68),
            fontFamily: getFontFamily(language, 'medium'),
            color: colors.textSecondary,
            marginRight: 2,
            marginTop: 2,
        }}>
        ₹
      </Text>
      <Text style={[
            {
                fontSize: size,
                fontFamily: getFontFamily(language, 'bold', true),
                color: resolvedColor,
                fontVariant: ['tabular-nums'],
            },
            style,
        ]}>
        {formatted}
      </Text>
    </View>);
}
const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'flex-start' },
});
