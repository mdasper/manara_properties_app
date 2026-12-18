import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { WifiOff } from 'lucide-react-native';
import { colors, durations, spacing } from '../../theme';
import { AppText } from './AppText';
export function OfflineBanner({ offline }) {
    if (!offline)
        return null;
    return (<Animated.View entering={SlideInUp.duration(durations.standard)} exiting={SlideOutUp.duration(durations.micro)} style={styles.banner}>
      <View style={styles.row}>
        <WifiOff size={16} color="#fff"/>
        <AppText variant="caption" weight="semibold" color="#fff">
          You are offline. Changes will sync when reconnected.
        </AppText>
      </View>
    </Animated.View>);
}
const styles = StyleSheet.create({
    banner: {
        backgroundColor: colors.danger,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        alignItems: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
});
