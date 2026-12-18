import React from 'react';
import { StyleSheet } from 'react-native';
import { colors, radius } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
export function IconButton({ icon, onPress, size = 40, backgroundColor = colors.surfaceMuted, style, accessibilityLabel, }) {
    return (<PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} style={[
            styles.base,
            { width: size, height: size, borderRadius: radius.full, backgroundColor },
            style ?? {},
        ]}>
      {icon}
    </PressableScale>);
}
const styles = StyleSheet.create({
    base: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
