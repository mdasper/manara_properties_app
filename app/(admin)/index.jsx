import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Building2, ChevronRight, CreditCard, FileText, Home, LogOut, MoreHorizontal, Settings, ShieldAlert, Users, Wrench, } from 'lucide-react-native';
import { colors, radius, shadows, spacing, useTheme } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { FadeInStagger } from '../../src/components/motion';
import { AppText, BottomNav, Card, Dialog, Divider, GlassCard, ListItem, SegmentedTabs, } from '../../src/components/ui';
import { RoleHeader } from '../../src/components/ui/RoleHeader';
import { AdminDashboardView } from '../../src/features/admin/AdminDashboardView';
import { PropertiesListView } from '../../src/features/admin/PropertiesListView';
import { TenantsListView } from '../../src/features/admin/TenantsListView';
import { ManagersListView } from '../../src/features/admin/ManagersListView';
import { PaymentsListView } from '../../src/features/admin/PaymentsListView';
export default function AdminShellScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const logout = useAppStore((s) => s.logout);
    const [activeTab, setActiveTab] = useState('home');
    const [peopleTab, setPeopleTab] = useState('tenants');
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
        {activeTab === 'home' && <AdminDashboardView />}
        {activeTab === 'properties' && <PropertiesListView />}
        {activeTab === 'people' && (<View style={{ flex: 1 }}>
            <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.xs }}>
              <SegmentedTabs tabs={[
                { key: 'tenants', label: t('nav.tenants') },
                { key: 'managers', label: t('nav.managers') },
            ]} activeKey={peopleTab} onChange={setPeopleTab}/>
            </View>
            {peopleTab === 'tenants' ? <TenantsListView /> : <ManagersListView />}
          </View>)}
        {activeTab === 'payments' && <PaymentsListView />}
        {activeTab === 'more' && (<ScrollView contentContainerStyle={[styles.content, { gap: 14 }]}>
            <FadeInStagger index={0}>
              <AppText variant="caption" weight="bold" color={colors.textSecondary} style={{ letterSpacing: 1.2, marginBottom: 6, marginLeft: 4 }}>
                OPERATIONS
              </AppText>
              <GlassCard variant="list" padded={false}>
                <ListItem title={t('nav.agreements')} subtitle="Leases, renewals & expiry tracking" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#E0E7FF', alignItems: 'center', justifyContent: 'center' }}><FileText size={18} color={colors.primary}/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(admin)/agreements')}/>
                <Divider style={{ marginVertical: 0 }}/>
                <ListItem title={t('nav.maintenance')} subtitle="Open tickets & vendor updates" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' }}><Wrench size={18} color="#B45309"/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(admin)/maintenance')}/>
                <Divider style={{ marginVertical: 0 }}/>
                <ListItem title={t('nav.reportsAudit')} subtitle="Revenue analytics & export PDF" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#DCFCE7', alignItems: 'center', justifyContent: 'center' }}><ShieldAlert size={18} color="#15803D"/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(admin)/reports-audit')}/>
              </GlassCard>
            </FadeInStagger>

            <FadeInStagger index={1}>
              <AppText variant="caption" weight="bold" color={colors.textSecondary} style={{ letterSpacing: 1.2, marginBottom: 6, marginLeft: 4 }}>
                ACCOUNT & SYSTEM
              </AppText>
              <GlassCard variant="list" padded={false}>
                <ListItem title={t('nav.settings')} subtitle="Preferences, language & intro" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}><Settings size={18} color="#0B1330"/></View>} right={<ChevronRight size={18} color={colors.textMuted}/>} onPress={() => router.push('/(admin)/settings')}/>
                <Divider style={{ marginVertical: 0 }}/>
                <ListItem title={t('auth.signOut')} subtitle="Sign out of MANARA Admin" left={<View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' }}><LogOut size={18} color={colors.danger}/></View>} onPress={() => setLogoutOpen(true)}/>
              </GlassCard>
            </FadeInStagger>
          </ScrollView>)}
      </View>

      <View style={styles.navWrap}>
        <View style={styles.floatingNav}>
          <BottomNav activeKey={activeTab} onSelect={setActiveTab} items={[
            { key: 'home', label: t('nav.home'), icon: (a) => <Home size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'properties', label: t('nav.properties'), icon: (a) => <Building2 size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'people', label: t('nav.people'), icon: (a) => <Users size={20} color={a ? colors.primary : colors.textSecondary}/> },
            { key: 'payments', label: t('nav.payments'), icon: (a) => <CreditCard size={20} color={a ? colors.primary : colors.textSecondary}/> },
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
