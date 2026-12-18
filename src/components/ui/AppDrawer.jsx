import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInLeft, FadeOut, runOnJS, SlideInLeft, SlideOutLeft, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { BarChart3, Bell, Building2, CheckCircle2, CreditCard, FileText, Home, LayoutDashboard, LogOut, Phone, Settings, Wrench } from 'lucide-react-native';
import { brand } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { usePendingApprovalsCount, formatBadgeCount } from '../../store/useApprovalStore';
import { useTheme } from '../../hooks/useTheme';
import { durations, spacing } from '../../theme';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Divider } from './SectionHeader';
import { ListItem } from './ListItem';
import { StatusChip } from './StatusChip';
import { Toggle } from './Toggle';
export function AppDrawer({ visible, onClose, inline = false }) {
    const { t } = useTranslation();
    const router = useRouter();
    const { colors } = useTheme();
    const { user, language, toggleLanguage, logout } = useAppStore();
    const pendingCount = usePendingApprovalsCount();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const dragX = useSharedValue(0);
    const dragStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: dragX.value }],
    }));
    const panGesture = Gesture.Pan()
        .activeOffsetX([-12, 12])
        .onUpdate((e) => {
            if (e.translationX < 0)
                dragX.set(e.translationX);
        })
        .onEnd((e) => {
            if (e.translationX < -60 || e.velocityX < -400) {
                dragX.set(withTiming(-360, { duration: 180 }));
                runOnJS(onClose)();
            }
            else {
                dragX.set(withSpring(0, { damping: 18, stiffness: 200 }));
            }
        });
    useEffect(() => {
        if (visible)
            dragX.set(0);
    }, [visible, dragX]);
    const go = (path) => {
        onClose();
        router.push(path);
    };
    const role = user?.role ?? 'admin';
    const content = (<><View style={styles.root}>
        {!inline ? (<Animated.View entering={FadeIn.duration(durations.micro)} exiting={FadeOut.duration(durations.micro)} style={StyleSheet.absoluteFill}>
            <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15, 23, 42, 0.08)' }]} onPress={onClose}/>
          </Animated.View>) : null}

        <GestureDetector gesture={panGesture}>
        <Animated.View entering={inline ? undefined : SlideInLeft.duration(durations.standard)} exiting={inline ? undefined : SlideOutLeft.duration(durations.micro)} style={[styles.drawer, { backgroundColor: '#FFFFFF' }, !inline && dragStyle]}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.header}>
              <Avatar name={user?.name ?? 'User'} size={48}/>
              <AppText variant="heading" color="#0B1330" style={{ fontSize: 18, fontWeight: '700', marginTop: 10 }} numberOfLines={1}>
                {user?.name ?? 'User'}
              </AppText>
              <AppText variant="caption" color="#5E6472" numberOfLines={1}>
                {user?.email ?? ''} · {role.toUpperCase()}
              </AppText>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 8 }}>
              <Animated.View entering={FadeInLeft.duration(durations.standard).delay(30)}>
              {role === 'admin' && (<>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E0E7FF' }]}><LayoutDashboard size={18} color="#1E3A8A"/></View>} title={t('admin.dashboard')} onPress={() => go('/(admin)')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#FEF3C7' }]}><CheckCircle2 size={18} color="#B45309"/></View>} title={t('admin.approvals')} right={pendingCount > 0 ? <StatusChip status="pending" label={formatBadgeCount(pendingCount)}/> : undefined} onPress={() => go('/(admin)/approvals')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E0E7FF' }]}><FileText size={18} color="#1E3A8A"/></View>} title={t('nav.agreements')} onPress={() => go('/(admin)/agreements')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#FEF3C7' }]}><Wrench size={18} color="#B45309"/></View>} title={t('nav.maintenance')} onPress={() => go('/(admin)/maintenance')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#DCFCE7' }]}><BarChart3 size={18} color="#15803D"/></View>} title={t('nav.reportsAudit')} onPress={() => go('/(admin)/reports-audit')}/>
                </>)}

              {role === 'manager' && (<>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E0E7FF' }]}><LayoutDashboard size={18} color="#1E3A8A"/></View>} title={t('manager.dashboard')} onPress={() => go('/(manager)')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#DCFCE7' }]}><Building2 size={18} color="#15803D"/></View>} title={t('manager.assignedProperties')} onPress={() => go('/(manager)/properties')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#FEF3C7' }]}><CreditCard size={18} color="#B45309"/></View>} title={t('nav.payments')} onPress={() => go('/(manager)/payments')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E2E8F0' }]}><Bell size={18} color="#0B1330"/></View>} title={t('nav.notificationsProfile')} onPress={() => go('/(manager)/notifications-profile')}/>
                </>)}

              {role === 'tenant' && (<>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E0E7FF' }]}><Home size={18} color="#1E3A8A"/></View>} title={t('tenant.myHome')} onPress={() => go('/(tenant)')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#DCFCE7' }]}><Building2 size={18} color="#15803D"/></View>} title="My Property" onPress={() => go('/(tenant)/my-property')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#FEF3C7' }]}><FileText size={18} color="#B45309"/></View>} title="My Agreement" onPress={() => go('/(tenant)/my-agreement')}/>
                  <ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E2E8F0' }]}><Phone size={18} color="#0B1330"/></View>} title="Contact" onPress={() => go('/(tenant)/contact')}/>
                </>)}

              <Divider />
              {role === 'admin' && (<ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E2E8F0' }]}><Settings size={18} color="#0B1330"/></View>} title={t('nav.settings')} onPress={() => go('/(admin)/settings')}/>)}
              {role === 'tenant' && (<ListItem style={styles.item} left={<View style={[styles.iconChip, { backgroundColor: '#E2E8F0' }]}><Settings size={18} color="#0B1330"/></View>} title="Settings & Help" onPress={() => go('/(tenant)/settings')}/>)}
              <View style={styles.quickRow}>
                <AppText variant="body" weight="semibold" color="#0B1330">தமிழ்</AppText>
                <Toggle value={language === 'ta'} onValueChange={toggleLanguage}/>
              </View>
              </Animated.View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <AppText variant="caption" weight="bold" color={colors.primary}>
                {brand.orgName} · v{brand.version}
              </AppText>
              <Button title={t('auth.signOut')} variant="danger" leftIcon={<LogOut size={16} color="#fff"/>} onPress={() => setLogoutOpen(true)} style={{ marginTop: spacing.xs }}/>
            </View>
          </SafeAreaView>
        </Animated.View>
        </GestureDetector>
      </View>

      <Dialog visible={logoutOpen} title={t('common.logoutTitle')} message={t('common.logoutConfirm')} destructive confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} onCancel={() => setLogoutOpen(false)} onConfirm={() => {
            setLogoutOpen(false);
            onClose();
            logout();
            router.replace('/(auth)/login');
        }}/>
    </>);
    if (inline)
        return (<>{content}</>);
    return (<Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      {content}
    </Modal>);
}
const styles = StyleSheet.create({
    root: { flex: 1, flexDirection: 'row' },
    drawer: {
        width: 286,
        height: '100%',
        shadowColor: '#0B1330',
        shadowOpacity: 0.14,
        shadowRadius: 20,
        shadowOffset: { width: 6, height: 0 },
        elevation: 10,
    },
    header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    quickRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, paddingLeft: spacing.lg + 4, paddingRight: spacing.md, paddingVertical: spacing.xs },
    footer: { padding: spacing.md, borderTopWidth: 1 },
    item: { backgroundColor: 'transparent' },
    iconChip: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
