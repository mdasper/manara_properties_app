import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Bell, Building2, ChevronRight, ClipboardCheck, CreditCard, Home, LogOut, MoreHorizontal, Users, Wrench, } from 'lucide-react-native';
import { colors, radius, shadows, spacing, useTheme } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { FadeInStagger } from '../../src/components/motion';
import { AppText, BottomNav, Card, Dialog, Divider, GlassCard, ListItem, } from '../../src/components/ui';
import { RoleHeader } from '../../src/components/ui/RoleHeader';
import { ManagerDashboardView } from '../../src/features/manager/ManagerDashboardView';
import { ManagerTenantsView } from '../../src/features/manager/ManagerTenantsView';
import { ManagerRequestsView } from '../../src/features/manager/ManagerRequestsView';
import { ManagerMaintenanceView } from '../../src/features/manager/ManagerMaintenanceView';
import { useApprovalStore } from '../../src/store/useApprovalStore';
export default function ManagerShellScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const logout = useAppStore((s) => s.logout);
    const pendingCount = useApprovalStore((s) => s.approvals.filter((a) => a.status === 'pending').length);
    const [activeTab, setActiveTab] = useState('home');
    const [logoutOpen, setLogoutOpen] = useState(false);
    const handleLogout = () => {
        setLogoutOpen(false);
        logout();
        router.replace('/(auth)/login');
    };
    const { colors: themeColors } = useTheme();
    return (<SafeAreaView style={[styles.root, { backgroundColor: themeColors.background }]} edges={['top', 'bottom']}>
      {activeTab !== 'home' ? <RoleHeader minimal/> : null}

      <View style={{ flex: 1 }}>
        {activeTab === 'home' && <ManagerDashboardView />}
        {activeTab === 'tenants' && <ManagerTenantsView />}
        {activeTab === 'requests' && <ManagerRequestsView />}
        {activeTab === 'maintenance' && <ManagerMaintenanceView />}
        {activeTab === 'more' && (<ScrollView contentContainerStyle={[styles.content, { gap: 14 }]}>
            <FadeInStagger index={0}>
              <AppText variant="caption" weight="bold" color={colors.textSecondary} style={{ letterSpacing: 1.2, marginBottom: 6, marginLeft: 4 }}>
                OPERATIONS
              </AppText>
              <GlassCard variant="list" padded={false}>
                <ListItem title={t('nav.properties')} subtitle="Assigned properties & unit status" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#E0E7FF', alignItems: 'center', justifyContent: 'center' }}><Building2 size={18} color={colors.primary}/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(manager)/properties')}/>
                <Divider style={{ marginVertical: 0 }}/>
                <ListItem title={t('nav.payments')} subtitle="Collect rent & view history" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' }}><CreditCard size={18} color="#B45309"/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(manager)/payments')}/>
              </GlassCard>
            </FadeInStagger>

            <FadeInStagger index={1}>
              <AppText variant="caption" weight="bold" color={colors.textSecondary} style={{ letterSpacing: 1.2, marginBottom: 6, marginLeft: 4 }}>
                ACCOUNT & SYSTEM
              </AppText>
              <GlassCard variant="list" padded={false}>
                <ListItem title={t('nav.notificationsProfile')} subtitle="Alerts & profile details" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center' }}><Bell size={18} color="#15803D"/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(manager)/notifications-profile')}/>
                <Divider style={{ marginVertical: 0 }}/>
                <ListItem title={t('auth.signOut')} subtitle="Sign out of Manager" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' }}><LogOut size={18} color={colors.danger}/></View>} onPress={() => setLogoutOpen(true)}/>
              </GlassCard>
            </FadeInStagger>
          </ScrollView>)}
      </View>

      <View style={styles.navWrap}>
        <View style={styles.floatingNav}>
          <BottomNav activeKey={activeTab} onSelect={setActiveTab} items={[
            { key: 'home', label: t('nav.home'), icon: (a) => <Home size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'tenants', label: t('nav.tenants'), icon: (a) => <Users size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'requests', label: t('nav.requests'), badgeCount: pendingCount, icon: (a) => <ClipboardCheck size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'maintenance', label: t('nav.maintenance'), icon: (a) => <Wrench size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'more', label: t('nav.more'), icon: (a) => <MoreHorizontal size={20} color={a ? colors.primary : colors.textSecondary}/> },
        ]}/>
        </View>
      </View>

      <Dialog visible={logoutOpen} title={t('common.logoutTitle')} message={t('common.logoutConfirm')} destructive confirmLabel={t('auth.signOut')} cancelLabel={t('common.cancel')} onCancel={() => setLogoutOpen(false)} onConfirm={handleLogout}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md, paddingBottom: 100 },
    navWrap: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs },
    floatingNav: { borderRadius: radius.lg, overflow: 'hidden', ...shadows.md },
});
