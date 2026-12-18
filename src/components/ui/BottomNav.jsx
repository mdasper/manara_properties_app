import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, } from 'react-native-reanimated';
import { colors, radius, shadows, spacing, springs } from '../../theme';
import { haptics } from '../../utils/haptics';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function BottomNav({ items, activeKey, onSelect }) {
    const width = useSharedValue(0);
    const activeIndex = Math.max(0, items.findIndex((i) => i.key === activeKey));
    const onLayout = (e) => {
        width.value = e.nativeEvent.layout.width;
    };
    const pillStyle = useAnimatedStyle(() => {
        const itemW = items.length > 0 ? width.value / items.length : 0;
        return {
            width: Math.max(0, itemW - 12),
            transform: [{ translateX: withSpring(activeIndex * itemW + 6, springs.snappy) }],
        };
    });
    return (<View style={styles.bar} onLayout={onLayout}>
      <Animated.View style={[styles.pill, pillStyle]}/>
      {items.map((item) => {
            const active = item.key === activeKey;
            return (<PressableScale key={item.key} onPress={() => {
                    haptics.select();
                    onSelect(item.key);
                }} style={styles.item}>
            <View style={styles.iconWrap}>
              {item.icon(active)}
              {item.badgeCount && item.badgeCount > 0 ? (<View style={styles.badge}>
                  <AppText variant="caption" color="#fff" style={{ fontSize: 10, lineHeight: 12 }}>
                    {item.badgeCount}
                  </AppText>
                </View>) : null}
            </View>
            <AppText variant="caption" weight={active ? 'bold' : 'medium'} color={active ? colors.primary : colors.textSecondary} numberOfLines={1}>
              {item.label}
            </AppText>
          </PressableScale>);
        })}
    </View>);
}
const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingVertical: spacing.xs,
        position: 'relative',
        ...shadows.sm,
    },
    pill: {
        position: 'absolute',
        top: 6,
        bottom: 6,
        left: 0,
        backgroundColor: colors.primaryTint,
        borderRadius: radius.md,
    },
    item: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
        gap: 2,
    },
    iconWrap: {
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -8,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: colors.danger,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
});
