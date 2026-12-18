import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, } from 'react-native-reanimated';
import { Bell, Languages, Moon, ShieldAlert, Sun } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { usePendingApprovalsCount, formatBadgeCount } from '../../store/useApprovalStore';
import { useTheme } from '../../hooks/useTheme';
import { useReducedMotion } from '../motion/useReducedMotion';
import { PressableScale } from '../motion/PressableScale';
import { AppDrawer } from './AppDrawer';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { IconButton } from './IconButton';
export function RoleHeader({ notificationCount = 2, onNotificationPress, minimal = false, }) {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const language = useAppStore((s) => s.language);
    const toggleLanguage = useAppStore((s) => s.toggleLanguage);
    const setDrawerOpen = useAppStore((s) => s.setDrawerOpen);
    const drawerOpen = useAppStore((s) => s.drawerOpen);
    const toggleTheme = useAppStore((s) => s.toggleTheme);
    const pendingApprovals = usePendingApprovalsCount();
    const { colors, isDark } = useTheme();
    const reduced = useReducedMotion();
    const badgeScale = useSharedValue(1);
    useEffect(() => {
        if (reduced || notificationCount <= 0)
            return;
        badgeScale.value = withRepeat(withSequence(withTiming(1.18, { duration: 700 }), withTiming(1, { duration: 700 })), -1, false);
    }, [badgeScale, notificationCount, reduced]);
    const badgeStyle = useAnimatedStyle(() => ({
        transform: [{ scale: badgeScale.value }],
    }));
    return (<>
      <View style={[styles.container, { backgroundColor: 'transparent', paddingHorizontal: 0 }]}>
        <PressableScale onPress={() => setDrawerOpen(true)} style={styles.left}>
          <View style={{ opacity: drawerOpen ? 0 : 1 }}>
            <Avatar name={user?.name ?? 'User'} size={42}/>
          </View>
          {!minimal ? (<View style={{ flex: 1 }}>
              <AppText variant="caption" color={colors.textSecondary}>
                {t('common.greeting')}
              </AppText>
              <AppText variant="heading" color={colors.text} numberOfLines={1}>
                {user?.name ?? 'MANARA'}
              </AppText>
            </View>) : null}
        </PressableScale>

        {minimal ? (<View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }}>
            <AppText variant="heading" weight="bold" color="#0B1330" style={{ letterSpacing: 2.5 }}>
              MANARA
            </AppText>
          </View>) : (<View style={styles.right}>
          {user?.role === 'admin' ? (<View style={{ position: 'relative' }}>
              <IconButton icon={<ShieldAlert size={18} color={colors.warning}/>} onPress={() => router.push('/(admin)/approvals')} size={40} backgroundColor={colors.warningTint} accessibilityLabel="Pending Approvals"/>
              {pendingApprovals > 0 ? (<View style={styles.badge}>
                  <AppText variant="caption" color="#fff" style={styles.badgeText}>
                    {formatBadgeCount(pendingApprovals)}
                  </AppText>
                </View>) : null}
            </View>) : null}
        <IconButton icon={<View style={styles.langPill}>
              <Languages size={14} color={colors.primary}/>
              <AppText variant="caption" weight="bold" color={colors.primary}>
                {language.toUpperCase()}
              </AppText>
            </View>} onPress={toggleLanguage} size={42} backgroundColor={colors.primaryTint} accessibilityLabel="Toggle language"/>

        <View style={{ position: 'relative' }}>
          <IconButton icon={<Bell size={20} color={colors.textPrimary}/>} onPress={onNotificationPress ?? (() => {
                if (user?.role === 'manager')
                    router.push('/(manager)/notifications-profile');
                else if (user?.role === 'tenant')
                    router.push('/(tenant)/notifications');
                else
                    router.push('/(admin)/approvals');
            })} size={42} backgroundColor={colors.surface} accessibilityLabel="Notifications"/>
          {notificationCount > 0 ? (<Animated.View style={[styles.badge, badgeStyle]}>
              <AppText variant="caption" color="#fff" style={styles.badgeText}>
                {notificationCount}
              </AppText>
            </Animated.View>) : null}
        </View>
      </View>)}
    </View>
    </>);
}
const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        gap: spacing.sm,
    },
    left: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: spacing.sm,
    },
    right: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    langPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    badge: {
        position: 'absolute',
        top: 2,
        right: 2,
        minWidth: 16,
        height: 16,
        borderRadius: radius.full,
        backgroundColor: '#DC2626',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: {
        fontSize: 10,
        lineHeight: 12,
        fontWeight: '700',
    },
});
