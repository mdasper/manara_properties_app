import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { Plus, X } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../../theme';
import { durations } from '../../theme/motion';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function FAB({ actions }) {
    const [open, setOpen] = useState(false);
    return (<View style={styles.container} pointerEvents="box-none">
      {open ? (<View style={styles.menu}>
          {actions.map((act, idx) => (<Animated.View key={act.key} entering={FadeInDown.duration(durations.micro).delay(idx * 40)} exiting={FadeOutDown.duration(durations.micro)}>
              <PressableScale onPress={() => {
                    setOpen(false);
                    act.onPress();
                }} style={styles.menuItem}>
                <AppText variant="small" weight="semibold">
                  {act.label}
                </AppText>
                <View style={styles.miniIcon}>{act.icon}</View>
              </PressableScale>
            </Animated.View>))}
        </View>) : null}

      <PressableScale onPress={() => setOpen((o) => !o)} style={styles.fab}>
        {open ? <X size={24} color="#fff"/> : <Plus size={24} color="#fff"/>}
      </PressableScale>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        right: spacing.md,
        bottom: spacing.lg,
        alignItems: 'flex-end',
    },
    menu: {
        marginBottom: spacing.sm,
        gap: spacing.xs,
        alignItems: 'flex-end',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        paddingVertical: 8,
        paddingLeft: 14,
        paddingRight: 8,
        borderRadius: radius.full,
        gap: spacing.xs,
        ...shadows.md,
    },
    miniIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.primaryTint,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.lg,
    },
});
