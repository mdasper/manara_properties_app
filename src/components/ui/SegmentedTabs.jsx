import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, } from 'react-native-reanimated';
import { springs, useTheme } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function SegmentedTabs({ tabs, activeKey, onChange }) {
    const { colors } = useTheme();
    const containerWidth = useSharedValue(0);
    const activeIndex = Math.max(0, tabs.findIndex((t) => t.key === activeKey));
    const onLayout = (e) => {
        containerWidth.value = e.nativeEvent.layout.width;
    };
    const isScrollable = tabs.length > 4;
    const indicatorStyle = useAnimatedStyle(() => {
        const tabWidth = tabs.length > 0 ? containerWidth.value / tabs.length : 0;
        return {
            width: tabWidth,
            transform: [{ translateX: withSpring(activeIndex * tabWidth, springs.snappy) }],
        };
    });
    if (isScrollable) {
        return (<View style={[styles.container, { borderBottomColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRow}>
            {tabs.map((tab) => {
                const isActive = tab.key === activeKey;
                return (<PressableScale key={tab.key} onPress={() => onChange(tab.key)} style={[styles.scrollTab, isActive && { borderBottomColor: colors.primary }]}>
                  <AppText variant="small" weight={isActive ? 'semibold' : 'medium'} color={isActive ? colors.primary : colors.textSecondary} numberOfLines={1}>
                    {tab.label}
                  </AppText>
                </PressableScale>);
            })}
          </ScrollView>
        </View>);
    }
    return (<View style={[styles.container, { borderBottomColor: colors.border }]} onLayout={onLayout}>
      <View style={styles.row}>
        {tabs.map((tab) => {
            const isActive = tab.key === activeKey;
            return (<PressableScale key={tab.key} onPress={() => onChange(tab.key)} style={styles.tab}>
              <AppText variant="small" weight={isActive ? 'semibold' : 'medium'} color={isActive ? colors.primary : colors.textSecondary} numberOfLines={1}>
                {tab.label}
              </AppText>
            </PressableScale>);
        })}
      </View>
      <Animated.View style={[styles.indicator, { backgroundColor: colors.primary }, indicatorStyle]}/>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1,
        position: 'relative',
    },
    row: {
        flexDirection: 'row',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    scrollRow: {
        flexDirection: 'row',
        gap: 4,
    },
    scrollTab: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignItems: 'center',
        borderBottomWidth: 2.5,
        borderBottomColor: 'transparent',
    },
    indicator: {
        height: 2.5,
        position: 'absolute',
        bottom: 0,
        left: 0,
    },
});
